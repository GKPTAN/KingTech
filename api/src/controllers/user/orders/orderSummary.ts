// src/controllers/user/orders/orderSummary.ts
import type { FastifyReply, FastifyRequest } from "fastify";
import type { SupabaseClient } from "@supabase/supabase-js";

import type { Database } from "../../../types/database.types.js";

interface OrderSummaryParams {
  order_id: string;
}

type OrderSummaryRequest = FastifyRequest<{
  Params: OrderSummaryParams;
}>;

export const orderSummaryController = async (
  request: OrderSummaryRequest,
  reply: FastifyReply,
  supabase: SupabaseClient<Database>,
) => {
  try {
    const { order_id } = request.params;

    const { data: order, error: orderError } = await supabase
      .from("orders")
      .select(
        "id, order_number, status, status_message, subtotal, total_amount, created_at, updated_at",
      )
      .eq("id", order_id)
      .eq("user_id", request.user.id)
      .maybeSingle();

    if (orderError) throw orderError;

    if (!order) {
      return reply.status(404).send({
        error: true,
        technicalError: false,
        message: "Pedido não encontrado.",
      });
    }

    const { data: items, error: itemsError } = await supabase
      .from("order_items")
      .select(
        "id, product_id, product_name, product_code, product_image, quantity, unit_price, total_price",
      )
      .eq("order_id", order.id)
      .order("created_at", { ascending: true });

    if (itemsError) throw itemsError;

    const { data: address, error: addressError } = await supabase
      .from("order_addresses")
      .select(
        "recipient_name, cep, street, number, complement, neighborhood, city, state",
      )
      .eq("order_id", order.id)
      .maybeSingle();

    if (addressError) throw addressError;

    if (!address) {
      return reply.status(404).send({
        error: true,
        technicalError: false,
        message: "Endereço do pedido não encontrado.",
      });
    }

    const { data: payment, error: paymentError } = await supabase
      .from("payments")
      .select(
        "method, status, amount, installments, paid_at, expires_at, created_at",
      )
      .eq("order_id", order.id)
      .maybeSingle();

    if (paymentError) throw paymentError;

    if (!payment) {
      return reply.status(404).send({
        error: true,
        technicalError: false,
        message: "Pagamento do pedido não encontrado.",
      });
    }

    return reply.status(200).send({
      error: false,
      technicalError: false,
      message: "Resumo do pedido carregado.",
      data: {
        order: {
          id: order.id,
          orderNumber: order.order_number,
          status: order.status,
          statusMessage: order.status_message,
          subtotal: order.subtotal,
          totalAmount: order.total_amount,
          createdAt: order.created_at,
          updatedAt: order.updated_at,
        },
        items: (items ?? []).map((item) => ({
          id: item.id,
          productId: item.product_id,
          productName: item.product_name,
          productCode: item.product_code,
          productImage: item.product_image,
          quantity: item.quantity,
          unitPrice: item.unit_price,
          totalPrice: item.total_price,
        })),
        address: {
          recipientName: address.recipient_name,
          cep: address.cep,
          street: address.street,
          number: address.number,
          complement: address.complement,
          neighborhood: address.neighborhood,
          city: address.city,
          state: address.state,
        },
        payment: {
          method: payment.method,
          status: payment.status,
          amount: payment.amount,
          installments: payment.installments,
          paidAt: payment.paid_at,
          expiresAt: payment.expires_at,
          createdAt: payment.created_at,
        },
      },
    });
  } catch (error) {
    console.error("Erro ao carregar resumo do pedido:", error);

    return reply.status(500).send({
      error: true,
      technicalError: true,
      message: "Não foi possível carregar o resumo do pedido.",
    });
  }
};