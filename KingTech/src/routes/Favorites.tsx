import { Link } from "react-router-dom";
import { ClipLoader } from "react-spinners";
import { MdLocalOffer } from "react-icons/md";

import { useFavorites } from "@/hooks/useFavorites";
import { useWidthWindow } from "@/hooks/useWindowWidth";

import { useAuth } from "@/context/useAuth";

import { CardMode } from "@/types/Products/products";

import ProductCard from "@/components/layout/ProductCard";

import "@/style/Favorites.css";
import "@/style/responsive/routes/Favorites/Favorites.responsive.css";

const Favorites = () => {
  const { user } = useAuth();
  const favoritesQuery = useFavorites();

  const favorites = favoritesQuery.data ?? [];
  const loading = favoritesQuery.isPending;
  const error = favoritesQuery.isError && favoritesQuery.data === undefined;

  let widthWindow = useWidthWindow();

  return (
    <div className="favorites">
      <title>Favoritos</title>
      {!user && (
        <div className="anon">
          <h2>Você não iniciou a sua jornada, então...</h2>
          <div>
            <Link className="login-link" to="/account/login">
              Faça login
            </Link>
            <Link className="register-link" to="/account/register">
              Não tem uma conta? Registra-se
            </Link>
          </div>
        </div>
      )}

      {user && loading && (
        <ClipLoader
          className="load_animation"
          color="#25967f"
          speedMultiplier={0.7}
          size={100}
        />
      )}

      {user && !loading && error && (
        <div className="aviso">
          <h2>Não foi possível carregar os favoritos</h2>
          <p>{error}</p>
        </div>
      )}

      {user && !loading && !error && favorites.length > 0 && (
        <div className="favorites-box">
          <ul className="favorites-list">
            {favorites &&
              favorites.map((favorite) => (
                <li key={favorite.id} className="favorite-item">
                  <ProductCard
                    mode={
                      widthWindow > 900 ? CardMode.LANDSCAPE : CardMode.PORTRAIT
                    }
                    name={favorite.name}
                    id={favorite.id}
                    img={favorite.img}
                    price={favorite.price}
                    alt={favorite.alt}
                    prevPrice={
                      Number(favorite.prevPrice) === 0
                        ? null
                        : Number(favorite.prevPrice)
                    }
                    button={false}
                    cart={false}
                  />
                </li>
              ))}
          </ul>
        </div>
      )}
      {user && !loading && !error && favorites.length === 0 && (
        <div className="aviso">
          <h2>Você não tem favoritos</h2>
          <p>
            {" "}
            Ainda está pensando? favorite alguns produtos para se preparar para
            ofertas futuras.
          </p>
          <Link className="btn-aviso" to="/">
            Ver Ofertas <MdLocalOffer size={20} />
          </Link>
        </div>
      )}
    </div>
  );
};

export default Favorites;
