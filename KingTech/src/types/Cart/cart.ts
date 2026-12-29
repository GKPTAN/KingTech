import type { AddressData } from "@/components/layout/pages/Cart/Address/AddressStep";

export type PaymentMethod = "credit_card" | "pix" | "boleto";

export interface CreditCardData {
  number: string;
  installments: number;
}

export interface PaymentSelection {
  method: PaymentMethod;
  creditCard: CreditCardData;

  // Fictícios e mantidos apenas na interface.
  pixCode: string;
  boletoBarcode: string;

  total: number;
  installmentValue?: number;
}

export interface CartAddressState extends AddressData {}

export interface CartCheckoutState {
  buyerFullName: string;
  address: CartAddressState;
  payment: PaymentSelection | null;
}

export interface PaymentData {
  method: PaymentMethod;
  creditCard: CreditCardData;
  pixCode?: string;
  boletoBarcode?: string;
  total: number;
  installmentValue?: number;
}
