import type { FastifyReply, FastifyRequest } from "fastify";
import type { SupabaseClient } from "@supabase/supabase-js";

import type { Database } from "../../../types/database.types.js";

interface ConfirmDeliveryParams {
  order_id: string;
}

export const listOrdersController = async (
  request: FastifyRequest,
  reply: FastifyReply,
  supabase: SupabaseClient<Database>,
) => {
  try {
    const { data: orders, error } = await supabase
      .from("orders")
      .select(
        "id, order_number, status, status_message, processing_reason, stock_deadline_at, subtotal, total_amount, created_at, updated_at"
      )
      .eq("user_id", request.user.id)
      .order("created_at", { ascending: false });

    if (error) {
      throw error;
    }

    const orderRows = orders ?? [];
    const orderIds = orderRows.map((order) => order.id);

    if (orderIds.length === 0) {
      return reply.status(200).send({
        error: false,
        technicalError: false,
        message: "Pedidos carregados com sucesso.",
        data: {
          orders: [],
        },
      });
    }

    const { data: items, error: itemsError } = await supabase
      .from("order_items")
      .select(
        "id, order_id, product_id, product_name, product_code, product_image, quantity, unit_price, total_price, created_at"
      )
      .in("order_id", orderIds)
      .order("created_at", { ascending: true });

    if (itemsError) {
      throw itemsError;
    }

    const itemsByOrder = new Map<
      string,
      NonNullable<typeof items>
    >();

    for (const item of items ?? []) {
      const orderItems = itemsByOrder.get(item.order_id) ?? [];
      orderItems.push(item);
      itemsByOrder.set(item.order_id, orderItems);
    }

    const ordersWithItems = orderRows.map((order) => ({
      ...order,
      items: itemsByOrder.get(order.id) ?? [],
    }));

    return reply.status(200).send({
      error: false,
      technicalError: false,
      message: "Pedidos carregados com sucesso.",
      data: {
        orders: ordersWithItems,
      },
    });
  } catch (error) {
    request.log.error(error, "Erro ao listar pedidos");

    return reply.status(500).send({
      error: true,
      technicalError: true,
      message: "Não foi possível carregar os pedidos.",
    });
  }
};

export const confirmDeliveryController = async (
  request: FastifyRequest<{ Params: ConfirmDeliveryParams }>,
  reply: FastifyReply,
  supabase: SupabaseClient<Database>,
) => {
  try {
    const { order_id } = request.params;

    const { data, error } = await supabase.rpc(
      "confirm_delivery_and_archive",
      {
        p_user_id: request.user.id,
        p_order_id: order_id,
      },
    );

    if (error) {
      const message = error.message ?? "";

      console.log("Error: ", message);

      if (
        message.includes("ORDER_NOT_FOUND")
        || message.includes("UNAUTHORIZED")
      ) {
        return reply.status(404).send({
          error: true,
          technicalError: false,
          message: "Pedido não encontrado.",
        });
      }

      if (message.includes("ORDER_NOT_DELIVERED")) {
        return reply.status(409).send({
          error: true,
          technicalError: false,
          message:
            "A entrega só pode ser confirmada quando o pedido estiver entregue.",
        });
      }

      if (message.includes("BACKEND_ONLY")) {
        return reply.status(403).send({
          error: true,
          technicalError: false,
          message: "Operação não autorizada.",
        });
      }

      throw error;
    }

    return reply.status(200).send({
      error: false,
      technicalError: false,
      message: "Entrega confirmada e pedido arquivado.",
      data,
    });
  } catch (error) {
    request.log.error(error, "Erro ao confirmar entrega");

    return reply.status(500).send({
      error: true,
      technicalError: true,
      message: "Não foi possível confirmar a entrega.",
    });
  }
};