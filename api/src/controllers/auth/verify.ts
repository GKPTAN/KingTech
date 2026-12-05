import type { FastifyRequest, FastifyReply } from "fastify";
import type { SupabaseClient } from "@supabase/supabase-js";
import type { VerifyInput } from "../../utils/validateData.js";
import type { SucessResponse, ErrorResponse, VerifyData } from "../../types/response.js";
import AuthClient from "./AuthClient.js";

const verifyController = async (
  request: FastifyRequest<{ Body: VerifyInput }>,
  reply: FastifyReply<{Reply: SucessResponse<VerifyData> | ErrorResponse}>,
  supabase: SupabaseClient,
) => {
  const { code } = request.body;
  const { user_id } = request.cookies;

  if (!user_id) {
    return reply
      .status(400)
      .send({
        message: "Tempo expirado! Tente novamente mais tarde",
        error: true,
      });
  }

  try {
    const result = await AuthClient.verifyAndCreateUser(user_id, code);
    reply.clearCookie("user_id");
    return reply.status(200).send({
      message: "E-mail confirmado com sucesso",
      error: false,
      technicalError: false,
      location: "/account/login",
    });
  } catch (error) {
    console.error("Erro ao verificar usuário:", error);
    if (error instanceof Error) {
      if (error.message === "Usuário não encontrado ou erro ao buscar dados.") {
        return reply
          .status(404)
          .send({
            message: "Usuário não encontrado ou erro ao buscar dados.",
            error: true,
          });
      }
      if (error.message === "Código de verificação inválido.") {
        return reply
          .status(400)
          .send({ message: "Código de verificação inválido.", error: true });
      }
    }

    return reply
      .status(500)
      .send({
        message: "Erro ao confirmar cadastro! entre em contato com o suporte.",
        error: true,
      });
  }
};

export default verifyController;
