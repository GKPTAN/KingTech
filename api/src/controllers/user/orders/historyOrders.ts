import type { FastifyReply, FastifyRequest } from "fastify";
import type { SupabaseClient } from "@supabase/supabase-js";

import type { Database } from "../../../types/database.types.js";

export const historyOrdersController = async (
  request: FastifyRequest,
  reply: FastifyReply,
  supabase: SupabaseClient<Database>,
) => {
  try {
    const { data: history, error } = await supabase
      .from("order_history")
      .select(
        "*",
      )
      .eq("user_id", request.user.id)
      .order("archived_at", { ascending: false });

    if (error) throw error;

    return reply.status(200).send({
      error: false,
      technicalError: false,
      message: "Histórico de pedidos carregado com sucesso.",
      data: {
        history: history ?? [],
      },
    });
  } catch (error) {
    request.log.error(error, "Erro ao carregar histórico de pedidos");

    return reply.status(500).send({
      error: true,
      technicalError: true,
      message: "Não foi possível carregar o histórico de pedidos.",
    });
  }
};