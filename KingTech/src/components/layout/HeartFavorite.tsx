import { useEffect, useRef, useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { RiHeartFill, RiHeartLine } from "react-icons/ri";

import { favoritesQueryKey, useFavorites } from "@/hooks/useFavorites";
import { useWidthWindow } from "@/hooks/useWindowWidth";

import AxiosConfig from "@/config/AxiosConfig";

import { useAuth } from "@/context/useAuth";

import Button from "./Button";

import "@/style/components/layout/HeartFavorite.css";

interface HeartFavoriteProps {
  product_id: string | number;
}

const HeartFavorite = ({ product_id }: HeartFavoriteProps) => {
  const [animate, setAnimate] = useState(false);
  const [isFavorite, setIsFavorite] = useState(false);
  const [loading, setLoading] = useState(false);
  const favoriteRef = useRef(false);
  const confirmedRef = useRef(false);
  const timerRef = useRef<number | null>(null);
  const animationTimerRef = useRef<number | null>(null);

  const { user, setGlobalMessage, setGlobalStatus } = useAuth();
  const { data: favorites, isPending, isError } = useFavorites();
  const queryClient = useQueryClient();

  const warningTimerRef = useRef<number | null>(null);
  const productId = String(product_id);

  let widthWindow = useWidthWindow();

  let mediaQuery = widthWindow <= 1024 ? 20 : 30;

  const isFavoriteInCache =
    favorites?.some((favorite) => favorite.id === productId) ?? false;

  useEffect(() => {
    const favorite = Boolean(user?.id) && isFavoriteInCache;

    favoriteRef.current = favorite;
    confirmedRef.current = favorite;
    setIsFavorite(favorite);
  }, [user?.id, productId, isFavoriteInCache]);

  useEffect(() => {
    return () => {
      if (timerRef.current !== null) {
        window.clearTimeout(timerRef.current);
      }

      if (animationTimerRef.current !== null) {
        window.clearTimeout(animationTimerRef.current);
      }
    };
  }, [product_id, user?.id]);

  useEffect(() => {
    return () => {
      if (warningTimerRef.current !== null) {
        window.clearTimeout(warningTimerRef.current);
      }
    };
  }, []);

  const showMessage = (message: string) => {
    setGlobalStatus("error");
    setGlobalMessage(message);

    if (warningTimerRef.current !== null) {
      window.clearTimeout(warningTimerRef.current);
    }

    warningTimerRef.current = window.setTimeout(() => {
      setGlobalStatus(null);
      setGlobalMessage("");
      warningTimerRef.current = null;
    }, 5000);
  };

  const handleClick = () => {
    if (!user) {
      showMessage("Faça login para adicionar produtos aos favoritos.");
      return;
    }

    if (isPending && !favorites) return;

    if (isError && !favorites) {
      showMessage("Não foi possível carregar seus favoritos. Tente novamente.");
      return;
    }

    const nextFavorite = !favoriteRef.current;

    favoriteRef.current = nextFavorite;
    setIsFavorite(nextFavorite);

    if (animationTimerRef.current !== null) {
      window.clearTimeout(animationTimerRef.current);
    }

    if (nextFavorite) {
      setAnimate(true);

      animationTimerRef.current = window.setTimeout(() => {
        setAnimate(false);
        animationTimerRef.current = null;
      }, 700);
    } else {
      setAnimate(false);
    }

    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current);
    }

    timerRef.current = window.setTimeout(async () => {
      setLoading(true);

      try {

        if (nextFavorite) {
          await AxiosConfig.post(`user/favorites/${product_id}`);
        } else {
          await AxiosConfig.delete(`user/favorites/${product_id}`);
        }

        confirmedRef.current = nextFavorite;
        await queryClient.invalidateQueries({
          queryKey: favoritesQueryKey(user.id),
        });
      } catch (error) {
        console.error("Erro ao atualizar favorito:", error);

        favoriteRef.current = confirmedRef.current;
        setIsFavorite(confirmedRef.current);
        showMessage("Não foi possível atualizar o favorito. Tente novamente.");
      } finally {
        setLoading(false);
        timerRef.current = null;
      }
    }, 600);
  };

  const buttonDisabled =
    loading || (Boolean(user) && isPending && !favorites);

  return (
    <div className={`heart_bubbly_wrapper ${animate ? "animate" : ""}`}>
      <Button
        type="button"
        nameAction={
          isFavorite ? (
            <RiHeartFill size={mediaQuery} />
          ) : (
            <RiHeartLine size={mediaQuery} />
          )
        }
        className={`heart_bubbly ${isFavorite ? "favorite" : ""}`}
        disabled={buttonDisabled}
        onClick={handleClick}
        aria-label={
          isFavorite
            ? "Remover dos favoritos"
            : "Adicionar aos favoritos"
        }
        aria-pressed={isFavorite}
      />
      {animate && (
        <>
          <span className="bubble bubble1">
            <RiHeartFill color="red" size={30} />
          </span>
          <span className="bubble bubble2">
            <RiHeartFill color="red" size={30} />
          </span>
          <span className="bubble bubble3">
            <RiHeartFill color="red" size={30} />
          </span>
          <span className="bubble bubble4">
            <RiHeartFill color="red" size={30} />
          </span>
          <span className="bubble bubble5">
            <RiHeartFill color="red" size={30} />
          </span>
        </>
      )}
    </div>
  );
};

export default HeartFavorite;
