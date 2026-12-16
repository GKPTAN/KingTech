import type { FastifyRequest, FastifyReply } from "fastify";
import type { SupabaseClient } from "@supabase/supabase-js";

import type { Database } from "../../../types/database.types.js";
import type {
  SucessResponse,
  ErrorResponse,
} from "../../../types/response.js";

type FavoriteProductRow = Pick<
  Database["public"]["Tables"]["products"]["Row"],
  "id" | "name" | "img" | "prev_price" | "price_in_card_store"
>;

interface FavoriteProduct {
  id: string;
  name: string;
  img: string;
  alt: string;
  prevPrice: number | null;
  price: number;
}

interface FavoritesResponse {
  data: {
    favorites: FavoriteProduct[];
  };
}

type FavoritesReply = FastifyReply<{
  Reply: SucessResponse<FavoritesResponse> | ErrorResponse;
}>;

// interfaces para os métodos

interface FavoriteParams {
  product_id: string;
}

interface FavoriteStatusResponse {
  isFavorite: boolean;
}

type FavoriteRequest = FastifyRequest<{
  Params: FavoriteParams;
}>;

type FavoriteStatusReply = FastifyReply<{
  Reply: SucessResponse<FavoriteStatusResponse> | ErrorResponse;
}>;

type FavoriteActionReply = FastifyReply<{
  Reply: SucessResponse | ErrorResponse;
}>;

const toFavoriteProduct = (
  product: FavoriteProductRow,
): FavoriteProduct | null => {
  const firstImage = product.img[0];

  if (!firstImage) return null;

  return {
    id: product.id,
    name: product.name,
    img: firstImage,
    alt: product.name,
    prevPrice: product.prev_price,
    price: product.price_in_card_store,
  };
};

export const getFavoriteController = async (
  request: FavoriteRequest,
  reply: FavoriteStatusReply,
  supabase: SupabaseClient<Database>,
) => {
  const { product_id } = request.params;

  try {
    const { data, error } = await supabase
      .from("favorites")
      .select("product_id")
      .eq("user_id", request.user.id)
      .eq("product_id", product_id)
      .maybeSingle();

    if (error) throw error;

    return reply.status(200).send({
      error: false,
      technicalError: false,
      message: "",
      isFavorite: Boolean(data),
    });
  } catch (error) {
    console.error("Erro ao verificar favorito:", error);

    return reply.status(500).send({
      error: true,
      technicalError: false,
      message: "Erro no servidor, tente novamente mais tarde",
    });
  }
};

export const addFavoriteController = async (
  request: FavoriteRequest,
  reply: FavoriteActionReply,
  supabase: SupabaseClient<Database>,
) => {
  const { product_id } = request.params;

  try {
    const { error } = await supabase
      .from("favorites")
      .upsert(
        {
          user_id: request.user.id,
          product_id,
        },
        {
          onConflict: "user_id,product_id",
          ignoreDuplicates: true,
        },
      );

    if (error) throw error;

    return reply.status(200).send({
      error: false,
      technicalError: false,
      message: "Produto adicionado aos favoritos",
    });
  } catch (error) {
    console.error("Erro ao adicionar favorito:", error);

    return reply.status(500).send({
      error: true,
      technicalError: false,
      message: "Erro no servidor, tente novamente mais tarde",
    });
  }
};

export const removeFavoriteController = async (
  request: FavoriteRequest,
  reply: FavoriteActionReply,
  supabase: SupabaseClient<Database>,
) => {
  const { product_id } = request.params;

  try {
    const { error } = await supabase
      .from("favorites")
      .delete()
      .eq("user_id", request.user.id)
      .eq("product_id", product_id);

    if (error) throw error;

    return reply.status(200).send({
      error: false,
      technicalError: false,
      message: "Produto removido dos favoritos",
    });
  } catch (error) {
    console.error("Erro ao remover favorito:", error);

    return reply.status(500).send({
      error: true,
      technicalError: false,
      message: "Erro no servidor, tente novamente mais tarde",
    });
  }
};

export const favoritesController = async (
  request: FastifyRequest,
  reply: FavoritesReply,
  supabase: SupabaseClient<Database>,
) => {
  try {
    const { data: favoriteRows, error: favoritesError } = await supabase
      .from("favorites")
      .select("product_id, created_at")
      .eq("user_id", request.user.id)
      .order("created_at", { ascending: false });

    if (favoritesError) throw favoritesError;

    if (!favoriteRows || favoriteRows.length === 0) {
      return reply.status(200).send({
        error: false,
        technicalError: false,
        message: "",
        data: {
          favorites: [],
        },
      });
    }

    const productIds = favoriteRows.map((favorite) => favorite.product_id);

    const { data: productRows, error: productsError } = await supabase
      .from("products")
      .select(
        "id, name, img, prev_price, price_in_card_store",
      )
      .in("id", productIds);

    if (productsError) throw productsError;

    const productsById = new Map(
      (productRows ?? []).map((product) => [product.id, product]),
    );

    const favorites = productIds
      .map((productId) => productsById.get(productId))
      .filter(
        (product): product is FavoriteProductRow =>
          product !== undefined,
      )
      .map(toFavoriteProduct)
      .filter(
        (product): product is FavoriteProduct =>
          product !== null,
      );

    return reply.status(200).send({
      error: false,
      technicalError: false,
      message: "",
      data: {
        favorites,
      },
    });
  } catch (error) {
    console.error("Erro ao buscar favoritos:", error);

    return reply.status(500).send({
      error: true,
      technicalError: false,
      message: "Erro no servidor, tente novamente mais tarde",
    });
  }
};