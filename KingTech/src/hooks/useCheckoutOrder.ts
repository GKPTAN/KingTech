import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import { cartQueryKey } from "@/hooks/useCart";

import AxiosConfig from "@/config/AxiosConfig";

import { useAuth } from "@/context/useAuth";

import type {
  CheckoutApiResponse,
  CreateOrderApiRequest,
  UserOrder,
  UserOrdersApiResponse
} from "@/types/Cart/createOrder";
import type { 
  OrderSummary,
  OrderSummaryApiResponse, 
} from "@/types/Cart/orderSummary";

export const useCheckoutOrder = () => {
  const { user } = useAuth();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (checkout: CreateOrderApiRequest) => {
      const response = await AxiosConfig.post<CheckoutApiResponse>(
        "/user/orders/checkout",
        checkout,
      );

      return response.data.data;
    },
    onSuccess: async () => {
      if (user?.id) {
        await queryClient.invalidateQueries({
          queryKey: cartQueryKey(user.id),
        });
      }
    },
  });
};

export const useOrderSummary = (orderId?: string) => {
  return useQuery({
    queryKey: ["order-summary", orderId],
    enabled: Boolean(orderId),
    queryFn: async (): Promise<OrderSummary> => {
      const response =
        await AxiosConfig.get<OrderSummaryApiResponse>(
          `/user/orders/${orderId}/summary`,
        );

      return response.data.data;
    },
  });
};

export const useOrders = () => {
  const { user } = useAuth();

  return useQuery({
    queryKey: ["orders", user?.id],
    enabled: Boolean(user?.id),
    queryFn: async (): Promise<UserOrder[]> => {
      const response =
        await AxiosConfig.get<UserOrdersApiResponse>(
          "/user/orders",
        );

      return response.data.data.orders;
    },
  });
};

interface ConfirmDeliveryResponse {
  error: false;
  technicalError: false;
  message: string;
  data: {
    history_id: string;
    order_id: string;
  };
}

export const useConfirmDelivery = () => {
  const { user } = useAuth();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (orderId: string) => {
      const response =
        await AxiosConfig.post<ConfirmDeliveryResponse>(
          `/user/orders/${orderId}/confirm_delivery`,
        );

      return response.data.data;
    },
    onSuccess: async () => {
      if (user?.id) {
        await Promise.all([
          queryClient.invalidateQueries({
            queryKey: ["orders", user.id],
          }),
          queryClient.invalidateQueries({
            queryKey: ["order-history", user.id],
          }),
        ]);
      }
    },
  });
};