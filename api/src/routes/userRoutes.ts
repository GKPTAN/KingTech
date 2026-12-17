import type { FastifyInstance, FastifyPluginOptions } from "fastify";
import type { ZodTypeProvider } from "fastify-type-provider-zod";

import { favoriteParamsSchema } from "../utils/validation/validateUserActions.js";
import { authHook } from "../middlewares/authHook.js";

import {
  addFavoriteController,
  removeFavoriteController,
  favoritesController
} from "../controllers/user/favorites/favorites.js";
import { 
  addCartController,
  getCartController
} from "@/controllers/user/cart/cart.js";

const UserRoutes = async (
  fastify: FastifyInstance,
  options: FastifyPluginOptions,
) => {
  const app = fastify.withTypeProvider<ZodTypeProvider>();

  app.get(
    "/favorites",
    { preHandler: [authHook] },
    (request, reply) =>
    favoritesController(request, reply, fastify.supabase),
  );

  app.post(
    "/favorites/:product_id",
    {
      preHandler: [authHook],
      schema: {
        params: favoriteParamsSchema,
      },
    },
    (request, reply) =>
      addFavoriteController(request, reply, fastify.supabase),
  );

  app.delete(
    "/favorites/:product_id",
    {
      preHandler: [authHook],
      schema: {
        params: favoriteParamsSchema,
      },
    },
    (request, reply) =>
      removeFavoriteController(request, reply, fastify.supabase),
  );

  app.get(
    "/cart",
    {
      preHandler: [authHook]
    },
    (request, reply) =>
      getCartController(request, reply, fastify.supabase),
  );

  app.post(
    "/cart/:product_id",
    {
      preHandler: [authHook],
      schema: {
        params: favoriteParamsSchema,
      }
    },
    (request, reply) =>
      addCartController(request, reply, fastify.supabase),
  );
};

export default UserRoutes;