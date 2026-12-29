export type OrderPaymentMethod =
  | "credit_card"
  | "pix"
  | "boleto";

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
  method: OrderPaymentMethod;
  installments: number | null;
}

export interface CreateOrderRequest {
  items: CreateOrderItemRequest[];
  address: CreateOrderAddressRequest;
  payment: CreateOrderPaymentRequest;
  buyer_full_name: string;
}

export interface CreateOrderResponse {
  order_id: string;
  order_number: string;
  status: "pending" | "approved";
}

export interface CartItemValidation {
  product_id: string;
  quantity: number;
  available_quantity: number | null;
}

export interface CreateOrderSuccessResponse {
  error: false;
  message: string;
  data: {
    order_id: string;
    order_number: string;
    status: "pending" | "approved";
  };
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