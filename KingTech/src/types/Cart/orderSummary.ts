export interface OrderSummaryItem {
  id: string;
  productId: string | null;
  productName: string;
  productCode: string;
  productImage: string | null;
  quantity: number;
  unitPrice: number;
  totalPrice: number;
}

export interface OrderSummaryAddress {
  recipientName: string;
  cep: string;
  street: string;
  number: string;
  complement: string | null;
  neighborhood: string;
  city: string;
  state: string;
}

export interface OrderSummaryPayment {
  method: "credit_card" | "pix" | "boleto";
  status: string;
  amount: number;
  installments: number | null;
  paidAt: string | null;
  expiresAt: string | null;
  createdAt: string;
}

export interface OrderSummaryOrder {
  id: string;
  orderNumber: string;
  status: string;
  statusMessage: string | null;
  subtotal: number;
  totalAmount: number;
  createdAt: string;
  updatedAt: string;
}

export interface OrderSummary {
  order: OrderSummaryOrder;
  items: OrderSummaryItem[];
  address: OrderSummaryAddress;
  payment: OrderSummaryPayment;
}

export interface OrderSummaryApiResponse {
  error: false;
  message: string;
  data: OrderSummary;
}

export const orderStatusLabel = (status: string) => {
  const labels: Record<string, string> = {
    pending_payment: "Aguardando pagamento",
    paid: "Pago",
    processing: "Processando",
    shipped: "Enviado",
    delivered: "Entregue",
    cancelled: "Cancelado",
  };

  return labels[status] ?? status;
};

export const paymentStatusLabel = (status: string) => {
  const labels: Record<string, string> = {
    pending: "Pendente",
    approved: "Aprovado",
    failed: "Recusado",
    cancelled: "Cancelado",
    refunded: "Reembolsado",
  };

  return labels[status] ?? status;
};