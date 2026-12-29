import { useQuery } from "@tanstack/react-query";

import AxiosConfig from "@/config/AxiosConfig";

import { useAuth } from "@/context/useAuth";

export interface OrderHistorySnapshotItem {
  product_id: string | null;
  product_name: string;
  product_code: string;
  quantity: number;
  unit_price: number;
  total_price: number;
}

export interface OrderHistorySnapshotAddress {
  recipient_name: string;
  cep: string;
  city: string;
  state: string;
}

export interface OrderHistorySnapshotPayment {
  method: "credit_card" | "pix" | "boleto";
  status: string;
  amount: number;
  installments: number | null;
  paid_at: string | null;
}

export interface OrderHistorySnapshot {
  items: OrderHistorySnapshotItem[];
  address: OrderHistorySnapshotAddress;
  payment: OrderHistorySnapshotPayment;
}

export interface OrderHistory {
  id: string;
  original_order_id: string;
  user_id: string;
  order_number: string;
  status: string;
  status_message: string | null;
  subtotal: number;
  total_amount: number;
  snapshot: OrderHistorySnapshot;
  purchased_at: string;
  archived_at: string;
}

export interface OrderHistoryResponse {
  error: false;
  technicalError: false;
  message: string;
  data: {
    history: OrderHistory[];
  };
}

export const useOrderHistory = () => {
  const { user } = useAuth();

  return useQuery({
    queryKey: ["order-history", user?.id],
    enabled: Boolean(user?.id),
    refetchOnMount: "always",
    queryFn: async (): Promise<OrderHistory[]> => {
      const response =
        await AxiosConfig.get<OrderHistoryResponse>(
          "/user/orders/history",
        );

      return response.data.data.history;
    },
  });
};