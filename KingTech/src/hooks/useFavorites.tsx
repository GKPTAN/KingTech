import { useQuery } from "@tanstack/react-query";

import AxiosConfig from "@/config/AxiosConfig";

import { useAuth } from "@/context/useAuth";

export interface FavoriteProduct {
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

export const favoritesQueryKey = (userId: string) =>
  ["user-favorites", userId] as const;

export const useFavorites = () => {
  const { user, loading: authLoading } = useAuth();

  return useQuery({
    queryKey: favoritesQueryKey(user?.id ?? ""),
    enabled: Boolean(user?.id) && !authLoading,
    queryFn: async () => {
      const response = await AxiosConfig.get<FavoritesResponse>(
        "user/favorites",
      );

      return response.data.data.favorites;
    },
  });
};