// api/src/controllers/user/cart/cart.ts

import type { FastifyReply, FastifyRequest } from "fastify";
import type { SupabaseClient } from "@supabase/supabase-js";

import type { Database } from "../../../types/database.types.js";
import type {
  ErrorResponse,
  SucessResponse,
} from "../../../types/response.js";

interface CartParams {
  product_id: string;
}

type CartRequest = FastifyRequest<{
  Params: CartParams;
}>;

type CartProduct = {
  id: string;
  name: string;
  img: string;
  prevPrice: number | null;
  price: number;
  pricePix: number;
  priceCard: number;
  alt: string;
  brand: string;
  code: string;
  tags: string[];
  quantity: number;
};

interface CartResponse {
  data: {
    products: CartProduct[];
  };
}

type CartReply = FastifyReply<{
  Reply: SucessResponse<CartResponse> | ErrorResponse;
}>;

type CartActionReply = FastifyReply<{
  Reply: SucessResponse | ErrorResponse;
}>;

export const addCartController = async (
  request: CartRequest,
  reply: CartActionReply,
  supabase: SupabaseClient<Database>,
) => {
  const { product_id } = request.params;

  try {
    const { data: product, error: productError } = await supabase
      .from("products")
      .select("id, quantity")
      .eq("id", product_id)
      .maybeSingle();

    if (productError) throw productError;

    if (!product) {
      return reply.status(404).send({
        error: true,
        technicalError: false,
        message: "Produto não encontrado.",
      });
    }

    if (product.quantity !== null && product.quantity <= 0) {
      return reply.status(409).send({
        error: true,
        technicalError: false,
        message: "Este produto está indisponível.",
      });
    }

    const { error: cartError } = await supabase
      .from("cart")
      .upsert(
        {
          user_id: request.user.id,
          product_id,
          quantity: 1,
        },
        {
          onConflict: "user_id,product_id",
          ignoreDuplicates: true,
        },
      );

    if (cartError) throw cartError;

    return reply.status(200).send({
      error: false,
      technicalError: false,
      message: "Produto adicionado à cesta.",
    });
  } catch (error) {
    console.error("Erro ao adicionar produto à cesta:", error);

    return reply.status(500).send({
      error: true,
      technicalError: false,
      message: "Não foi possível adicionar o produto à cesta.",
    });
  }
};

export const getCartController = async (
  request: FastifyRequest,
  reply: CartReply,
  supabase: SupabaseClient<Database>,
) => {
  try {
    const { data: cartRows, error: cartError } = await supabase
      .from("cart")
      .select("product_id, quantity")
      .eq("user_id", request.user.id);

    if (cartError) throw cartError;

    const validCartRows = (cartRows ?? []).filter(
      (row): row is { product_id: string; quantity: number } =>
        row.product_id !== null,
    );

    if (validCartRows.length === 0) {
      return reply.status(200).send({
        error: false,
        technicalError: false,
        message: "",
        data: { products: [] },
      });
    }

    const productIds = validCartRows.map((row) => row.product_id);

    const { data: productRows, error: productsError } = await supabase
      .from("products")
      .select(
        "id, name, img, brand, code, tags, prev_price, price_in_card_store, price_pix",
      )
      .in("id", productIds);

    if (productsError) throw productsError;

    const productsById = new Map(
      (productRows ?? []).map((product) => [product.id, product]),
    );

    const products: CartProduct[] = validCartRows.flatMap((cartRow) => {
      const product = productsById.get(cartRow.product_id);
      const firstImage = product?.img[0];

      if (!product || !firstImage) return [];

      return [{
        id: product.id,
        name: product.name,
        img: firstImage,
        prevPrice: product.prev_price,
        price: product.price_in_card_store,
        pricePix: product.price_pix ?? product.price_in_card_store,
        priceCard: product.price_in_card_store,
        alt: product.name,
        brand: product.brand,
        code: product.code,
        tags: product.tags ?? [],
        quantity: cartRow.quantity ?? 1,
      }];
    });

    return reply.status(200).send({
      error: false,
      technicalError: false,
      message: "",
      data: { products },
    });
  } catch (error) {
    console.error("Erro ao buscar cesta:", error);

    return reply.status(500).send({
      error: true,
      technicalError: false,
      message: "Não foi possível carregar a cesta.",
    });
  }
};