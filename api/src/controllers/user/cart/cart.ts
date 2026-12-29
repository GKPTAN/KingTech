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

interface UpdateCartQuantityBody {
  quantity: number;
}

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

    const validCartRows = (cartRows ?? []).flatMap((row) => {
      if (row.product_id === null) return [];

      return [{
        product_id: row.product_id,
        quantity: row.quantity ?? 1,
      }]; 
    });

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

export const removeCartController = async (
  request: CartRequest,
  reply: CartActionReply,
  supabase: SupabaseClient<Database>,
) => {
  const { product_id } = request.params;

  try {
    const { error } = await supabase
      .from("cart")
      .delete()
      .eq("user_id", request.user.id)
      .eq("product_id", product_id);

    if (error) throw error;

    return reply.status(200).send({
      error: false,
      technicalError: false,
      message: "Produto removido da cesta.",
    });
  } catch (error) {
    console.error("Erro ao remover produto da cesta:", error);

    return reply.status(500).send({
      error: true,
      technicalError: false,
      message: "Não foi possível remover o produto da cesta.",
    });
  }
};

export const removeAllCartController = async (
  request: FastifyRequest,
  reply: CartActionReply,
  supabase: SupabaseClient<Database>,
) => {
  try {
    const { error } = await supabase
      .from("cart")
      .delete()
      .eq("user_id", request.user.id);

    if (error) throw error;

    return reply.status(200).send({
      error: false,
      technicalError: false,
      message: "Todos os produtos foram removidos da cesta.",
    });
  } catch (error) {
    console.error("Erro ao remover todos os produtos da cesta:", error);

    return reply.status(500).send({
      error: true,
      technicalError: false,
      message: "Não foi possível remover todos os produtos da cesta.",
    });
  }
};

export const updateCartQuantityController = async (
  request: FastifyRequest<{
    Params: CartParams;
    Body: UpdateCartQuantityBody;
  }>,
  reply: CartActionReply,
  supabase: SupabaseClient<Database>,
) => {
  try {
    const { quantity } = request.body;
    const { product_id } = request.params;

    if (!Number.isInteger(quantity) || quantity < 1 || quantity > 99) {
      return reply.status(400).send({
        error: true,
        technicalError: false,
        message: "Quantidade inválida.",
      });
    }

    const { data: product, error: productError } = await supabase
      .from("products")
      .select("quantity")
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

    if (
      product.quantity !== null &&
      quantity > product.quantity
    ) {
      return reply.status(409).send({
        error: true,
        technicalError: false,
        message: "Quantidade solicitada maior que o estoque.",
      });
    }

    const { data: updatedCart, error: cartError } = await supabase
      .from("cart")
      .update({ quantity })
      .eq("user_id", request.user.id)
      .eq("product_id", product_id)
      .select("product_id")
      .maybeSingle();

    if (cartError) throw cartError;

    if (!updatedCart) {
      return reply.status(404).send({
        error: true,
        technicalError: false,
        message: "Produto não está na cesta.",
      });
    }

    return reply.status(200).send({
      error: false,
      technicalError: false,
      message: "Quantidade atualizada.",
    });
  } catch (error) {
    console.error("Erro ao atualizar quantidade da cesta:", error);

    return reply.status(500).send({
      error: true,
      technicalError: false,
      message: "Não foi possível atualizar a quantidade.",
    });
  }
};