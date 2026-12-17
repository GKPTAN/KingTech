import { useRef } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useNavigate } from "react-router-dom";

import AxiosConfig from "@/config/AxiosConfig";

import { useAuth } from "@/context/useAuth";

import type { ProductsInCart } from "@/types/products";

interface CartResponse {
  data: {
    products: ProductsInCart[];
  };
}

interface ApiResponse {
  error: boolean;
  message: string;
}

export const cartQueryKey = (userId: string) =>
  ["user-cart", userId] as const;

export const useCart = () => {
  const {
    user,
    loading: authLoading,
    setGlobalMessage,
    setGlobalStatus,
  } = useAuth();

  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const messageTimerRef = useRef<number | null>(null);
  const userId = user?.id;

  const showMessage = (message: string, status: "sucess" | "error") => {
    setGlobalStatus(status);
    setGlobalMessage(message);

    if (messageTimerRef.current !== null) {
      window.clearTimeout(messageTimerRef.current);
    }

    messageTimerRef.current = window.setTimeout(() => {
      setGlobalStatus(null);
      setGlobalMessage("");
      messageTimerRef.current = null;
    }, 5000);
  };

  const cartQuery = useQuery({
    queryKey: cartQueryKey(userId ?? ""),
    enabled: Boolean(userId) && !authLoading,
    queryFn: async () => {
      const response = await AxiosConfig.get<CartResponse>("user/cart");
      return response.data.data.products;
    },
  });

  const addMutation = useMutation({
    mutationFn: async (productId: string) => {
      const response = await AxiosConfig.post<ApiResponse>(
        `user/cart/${productId}`,
      );

      if (response.data.error) {
        throw new Error(response.data.message);
      }

      return response.data;
    },
    onSuccess: async (response) => {
      if (userId) {
        await queryClient.invalidateQueries({
          queryKey: cartQueryKey(userId),
        });
      }

      showMessage(response.message || "Produto adicionado à cesta.", "sucess");
      navigate("/cart");
    },
    onError: (error) => {
      console.error("Erro ao adicionar produto à cesta:", error);
      showMessage("Não foi possível adicionar o produto à cesta.", "error");
    },
  });

  const addProduct = (productId: string | number) => {
    if (authLoading) return;

    if (!userId) {
      showMessage("Faça login para adicionar produtos à cesta.", "error");
      return;
    }

    addMutation.mutate(String(productId));
  };

  return {
    products: cartQuery.data ?? [],
    isPending: cartQuery.isPending,
    isError: cartQuery.isError,
    addProduct,
    isAdding: addMutation.isPending,
  };
};