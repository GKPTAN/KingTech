import { useRef } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useNavigate } from "react-router-dom";

import AxiosConfig from "@/config/AxiosConfig";

import { useAuth } from "@/context/useAuth";

import type { ProductsInCart } from "@/types/Products/products";

interface CartResponse {
  data: {
    products: ProductsInCart[];
  };
}

interface ApiResponse {
  error: boolean;
  message: string;
}

export const cartQueryKey = (userId: string) => ["user-cart", userId] as const;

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

  const isProductInCart = (productId: string | number) =>
    (cartQuery.data ?? []).some(
      (product) => String(product.id) === String(productId),
    );

  const removeAllMutation = useMutation({
    mutationFn: async () => {
      const response = await AxiosConfig.delete<ApiResponse>("user/cart");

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

      showMessage(
        response.message || "Todos os produtos foram removidos da cesta.",
        "sucess",
      );
    },
    onError: (error) => {
      console.error("Erro ao remover todos os produtos da cesta:", error);
      showMessage(
        "Não foi possível remover todos os produtos da cesta.",
        "error",
      );
    },
  });

  const removeProductMutation = useMutation({
    mutationFn: async (productId: string) => {
      const response = await AxiosConfig.delete<ApiResponse>(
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

      showMessage(response.message || "Produto removido da cesta.", "sucess");
    },
    onError: (error) => {
      console.error("Erro ao remover produto da cesta:", error);
      showMessage("Não foi possível remover o produto da cesta.", "error");
    },
  });

  const removeAllProducts = () => {
    if (authLoading) return;

    if (!userId) {
      showMessage("Faça login para alterar sua cesta.", "error");
      return;
    }

    removeAllMutation.mutate();
  };

  const removeProduct = (productId: string | number) => {
    if (authLoading) return;

    if (!userId) {
      showMessage("Faça login para alterar sua cesta.", "error");
      return;
    }

    removeProductMutation.mutate(String(productId));
  };

  const updateQuantityMutation = useMutation({
  mutationFn: async ({
    productId,
    quantity,
  }: {
    productId: string;
    quantity: number;
  }) => {
    const response = await AxiosConfig.patch<ApiResponse>(
      `user/cart/${productId}`,
      { quantity },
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

    showMessage(
      response.message || "Quantidade atualizada.",
      "sucess",
    );
  },
  onError: (error) => {
    console.error("Erro ao atualizar quantidade:", error);
    showMessage(
      "Não foi possível atualizar a quantidade.",
      "error",
    );
  },
});

const updateQuantity = (
  productId: string | number,
  quantity: number,
): Promise<ApiResponse> => {
  if (authLoading) {
    return Promise.reject(new Error("Autenticação ainda carregando."));
  };

  if (!userId) {
    showMessage("Faça login para alterar sua cesta.", "error");
    return Promise.reject(new Error("Usuário não autenticado."));
  }

  return updateQuantityMutation.mutateAsync({
    productId: String(productId),
    quantity,
  });
};

  return {
    products: cartQuery.data ?? [],
    isPending: cartQuery.isPending,
    isError: cartQuery.isError,
    addProduct,
    isAdding: addMutation.isPending,
    isProductInCart,
    removeAllProducts,
    removeProduct,
    isRemovingAll: removeAllMutation.isPending,
    isRemovingProduct: removeProductMutation.isPending,
    removingVariable: removeProductMutation.variables,
    updateQuantity,
    isUpdateQuantity: updateQuantityMutation.isPending,
    updatingQuantityVariable: updateQuantityMutation.variables,
  };
};
