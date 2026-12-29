// src/types/createOrder.ts
import type { PaymentMethod } from "@/types/Cart/cart";

export interface CreateOrderItemRequest {
  product_id: string;
  quantity: number;
}

export interface CreateOrderAddressRequest {
  recipient_name: string;
  cep: string;
  street: string;
  number: string;
  complement?: string;
  neighborhood: string;
  city: string;
  state: string;
}

export interface CreateOrderPaymentRequest {
  method: PaymentMethod;
  installments: number | null;
}

export interface CreateOrderApiRequest {
  items: CreateOrderItemRequest[];
  address: CreateOrderAddressRequest;
  payment: CreateOrderPaymentRequest;
}

export type OrderStatus =
  | 'pending_payment'
  | 'paid'
  | 'processing'
  | 'shipped'
  | 'delivered'
  | 'cancelled'

export type PaymentStatus =
  | "pending"
  | "approved"
  | "failed"
  | "cancelled"
  | "refunded";

export interface CheckoutResponse {
  order_id: string;
  order_number: string;
  status: OrderStatus;
  subtotal: number;
  total_amount: number;
  payment_status: PaymentStatus;
}

export interface CheckoutApiResponse {
  error: false;
  message: string;
  data: CheckoutResponse;
}

export interface UserOrderItem {
  id: string;
  order_id: string;
  product_id: string | null;
  product_name: string;
  product_code: string;
  product_image: string | null;
  quantity: number;
  unit_price: number;
  total_price: number;
  created_at: string;
}

export interface UserOrder {
  id: string;
  order_number: string;
  status: OrderStatus;
  status_message: string | null;
  processing_reason: string | null;
  stock_deadline_at: string | null;
  subtotal: number;
  total_amount: number;
  created_at: string;
  updated_at: string;
  items: UserOrderItem[];
}

export interface UserOrdersApiResponse {
  error: false;
  technicalError: false;
  message: string;
  data: {
    orders: UserOrder[];
  };
}