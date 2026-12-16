import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ClipLoader } from 'react-spinners';
import { MdLocalOffer } from 'react-icons/md';

import { useWidthWindow } from '@/hooks/useWindowWidth';

import AxiosConfig from '@/config/AxiosConfig';

import { useAuth } from '@/context/useAuth';
 
import { CardMode } from '@/types/products';

import ProductCard from '@/components/layout/ProductCard';

import '@/style/Favorites.css';
import '@/style/responsive/routes/Favorites/Favorites.responsive.css';

interface FavoriteProduct {
  id: string;
  name: string;
  img: string;
  alt: string;
  prevPrice: number | null;
  price: number;
}

interface FavoritesResponse {
  data: {
    favorites: FavoriteProduct[];
  };
}

const Favorites = () => {
  const [favorites, setFavorites] = useState<FavoriteProduct[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const { user } = useAuth();

  let widthWindow = useWidthWindow();

  useEffect(() => {
    let active = true;

    if (!user) {
      setFavorites([]);
      setLoading(false);
      return;
    }

    const loadFavorites = async () => {
      setLoading(true);
      setError("");

      try {
        const response = await AxiosConfig.get<FavoritesResponse>(
          "user/favorites",
        );

        if (!active) return;

        setFavorites(response.data.data.favorites);
      } catch (error) {
        console.error("Erro ao carregar favoritos:", error);

        if (active) {
          setError("Não foi possível carregar seus favoritos.");
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    };

    loadFavorites();

    return () => {
      active = false;
    };
  }, [user]);

  return (
    <div className="favorites">
        <title>Favoritos</title>
        {!user && (
          <div className='anon'>
            <h2>Você não iniciou a sua jornada, então...</h2>
            <div>
              <Link className='login-link' to="/account/login">Faça login</Link>
              <Link className='register-link' to="/account/register">Não tem uma conta? Registra-se</Link>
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
          <div className='favorites-box'>
            <ul className='favorites-list'>
              {favorites && favorites.map((favorite) => (
                <li key={favorite.id} className='favorite-item'>
                  <ProductCard 
                    mode={widthWindow > 900 ? CardMode.LANDSCAPE : CardMode.PORTRAIT}
                    name={favorite.name}
                    id={favorite.id}
                    img={favorite.img}
                    price={favorite.price}
                    alt={favorite.alt}
                    prevPrice={Number(favorite.prevPrice) === 0 ? null : Number(favorite.prevPrice)}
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
            <p> Ainda está pensando? favorite alguns produtos para se preparar para ofertas futuras.</p>
            <Link className="btn-aviso" to="/">Ver Ofertas <MdLocalOffer size={20} /></Link>
          </div>
        )}
    </div>
  );
};

export default Favorites