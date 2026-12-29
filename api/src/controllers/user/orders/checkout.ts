import { randomUUID } from "node:crypto";
import type { FastifyReply, FastifyRequest } from "fastify";
import type { SupabaseClient } from "@supabase/supabase-js";

import type { Database } from "../../../types/database.types.js";
import type { CreateOrderRequest } from "../../../utils/validation/validateOrderUser.js";

interface ViaCepResponse {
  erro?: boolean;
  logradouro?: string;
  bairro?: string;
  localidade?: string;
  uf?: string;
}

interface AddressValidationResult {
  error: string | null;
  uf?: string;
}

const normalizeText = (value: string) =>
  value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .trim()
    .toLowerCase()
    .replace(/\s+/g, " ");

const normalizeCep = (value: string) =>
  value.replace(/\D/g, "");

const stateMatches = (addressState: string, uf: string) => {
  const normalizedState = normalizeText(addressState);
  const normalizedUf = normalizeText(uf);

  if (normalizedState === normalizedUf) return true;

  const states: Record<string, string> = {
    ac: "acre",
    al: "alagoas",
    ap: "amapa",
    am: "amazonas",
    ba: "bahia",
    ce: "ceara",
    df: "distrito federal",
    es: "espirito santo",
    go: "goias",
    ma: "maranhao",
    mt: "mato grosso",
    ms: "mato grosso do sul",
    mg: "minas gerais",
    pa: "para",
    pb: "paraiba",
    pr: "parana",
    pe: "pernambuco",
    pi: "piaui",
    rj: "rio de janeiro",
    rn: "rio grande do norte",
    rs: "rio grande do sul",
    ro: "rondonia",
    rr: "roraima",
    sc: "santa catarina",
    sp: "sao paulo",
    se: "sergipe",
    to: "tocantins",
  };

  return states[normalizedUf] === normalizedState;
};

const validateAddressWithViaCep = async (
  address: CreateOrderRequest["address"],
): Promise<AddressValidationResult> => {
  const cep = normalizeCep(address.cep);

  if (!/^\d{8}$/.test(cep)) {
    return {
      error: "CEP inválido.",
    };
  }

  let response: Response;

  try {
    response = await fetch(
      `https://viacep.com.br/ws/${cep}/json/`,
      { signal: AbortSignal.timeout(5000) },
    );
  } catch {
    throw new Error("VIACEP_UNAVAILABLE");
  }

  if (!response.ok) {
    throw new Error("VIACEP_UNAVAILABLE");
  }

  const data = (await response.json()) as ViaCepResponse;

  if (data.erro) {
    return {
      error: "CEP não encontrado.",
    };
  }

  if (
    normalizeText(address.neighborhood) !==
    normalizeText(data.bairro ?? "")
  ) {
    return {
      error: "Bairro não corresponde ao CEP informado.",
    };
  }

  if (
    normalizeText(address.city) !==
    normalizeText(data.localidade ?? "")
  ) {
    return {
      error: "Cidade não corresponde ao CEP informado.",
    };
  }

  if (!data.uf || !stateMatches(address.state, data.uf)) {
    return {
      error: "Estado não corresponde ao CEP informado.",
    };
  }

  return {
    error: null,
    uf: data.uf.toUpperCase(),
  };
};

export const checkoutController = async (
  request: FastifyRequest<{ Body: CreateOrderRequest }>,
  reply: FastifyReply,
  supabase: SupabaseClient<Database>,
) => {
  try {
    // 1. Validar endereço
    const addressValidation = await validateAddressWithViaCep(
      request.body.address,
    );

    if (addressValidation.error) {
      return reply.status(422).send({
        error: true,
        technicalError: false,
        message: addressValidation.error,
      });
    }

    if (!addressValidation.uf) {
      return reply.status(422).send({
        error: true,
        technicalError: false,
        message: "Não foi possível identificar o estado do CEP.",
      });
    }

    // 2. Preparar os dados para a função PostgreSQL
    const { address, payment } = request.body;

    const orderNumber =
      `KT-${Date.now().toString().slice(-10)}-${randomUUID()
        .slice(0, 8)
        .toUpperCase()}`;

    // 3. Executar a transação no PostgreSQL
    const { data, error } = await supabase.rpc("create_order", {
      p_user_id: request.user.id,
      p_order_number: orderNumber,
      p_items: request.body.items,

      p_address: {
        recipient_name: address.recipient_name,
        cep: normalizeCep(address.cep),
        street: address.street,
        number: address.number,
        complement: address.complement ?? null,
        neighborhood: address.neighborhood,
        city: address.city,
        state: addressValidation.uf,
      },

      p_payment: {
        method: payment.method,
        installments:
          payment.method === "credit_card"
            ? payment.installments
            : null,
      },
    });

    if (error) {
      console.error("Erro ao criar pedido:", error);

      // 4. Tratar erros conhecidos da função SQL
      const message = error.message;

      if (message.includes("CART_EMPTY")) {
        return reply.status(409).send({
          error: true,
          technicalError: false,
          message: "A cesta está vazia.",
        });
      }

      if (message.includes("INSUFFICIENT_STOCK")) {
        return reply.status(409).send({
          error: true,
          technicalError: false,
          message: "Estoque insuficiente para um ou mais produtos.",
        });
      }

      if (message.includes("PRODUCT_NOT_FOUND")) {
        return reply.status(409).send({
          error: true,
          technicalError: false,
          message: "Um ou mais produtos não foram encontrados.",
        });
      }

      throw error;
    }

    // 5. Responder ao frontend
    return reply.status(201).send({
      error: false,
      technicalError: false,
      message: "Pedido criado com sucesso.",
      data,
    });

  } catch (error) {
    console.error("Erro no checkout:", error);

    if (
      error instanceof Error &&
      error.message === "VIACEP_UNAVAILABLE"
    ) {
      return reply.status(503).send({
        error: true,
        technicalError: false,
        message: "O serviço de validação de CEP está temporariamente indisponível.",
      });
    }

    return reply.status(500).send({
      error: true,
      technicalError: true,
      message: "Não foi possível finalizar o pedido.",
    });
  }
};
