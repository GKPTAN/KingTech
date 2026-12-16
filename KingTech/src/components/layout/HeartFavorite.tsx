import { useEffect, useRef, useState } from "react";
import { RiHeartFill, RiHeartLine } from "react-icons/ri";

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

  const warningTimerRef = useRef<number | null>(null);

  let widthWindow = useWidthWindow();

  let mediaQuery = 30;

  if (widthWindow <= 1024) {
    mediaQuery = 20;
  }

  useEffect(() => {
    let active = true;

    const loadFavorite = async () => {
      try {
        const response = await AxiosConfig.get(`user/favorites/${product_id}`);

        if (!active) return;

        const favorite = Boolean(response.data.isFavorite);
        favoriteRef.current = favorite;
        confirmedRef.current = favorite;
        setIsFavorite(favorite);
      } catch (error) {
        console.error("Erro ao buscar favorito:", error);
      }
    };

    loadFavorite();

    return () => {
      active = false;

      if (timerRef.current !== null) {
        window.clearTimeout(timerRef.current);
      }

      if (animationTimerRef.current !== null) {
        window.clearTimeout(animationTimerRef.current);
      }

      if (warningTimerRef.current !== null) {
        window.clearTimeout(warningTimerRef.current);
      }
    };
  }, [product_id]);

  const showLoginWarning = () => {
    if (warningTimerRef.current !== null) {
      window.clearTimeout(warningTimerRef.current);
    }

    setGlobalStatus("error");
    setGlobalMessage(
      "Faça login para adicionar produtos aos favoritos.",
    );

    warningTimerRef.current = window.setTimeout(() => {
      setGlobalStatus(null);
      setGlobalMessage("");
    }, 5000);
  };

  const handleClick = () => {
    if (!user) {
      showLoginWarning();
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
      } catch (error) {
        console.error("Erro ao atualizar favorito:", error);

        favoriteRef.current = confirmedRef.current;
        setIsFavorite(confirmedRef.current);
      } finally {
        setLoading(false);
      }
    }, 600);
  };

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
        disabled={loading}
        onClick={handleClick}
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
