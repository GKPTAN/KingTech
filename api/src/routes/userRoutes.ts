import type { FastifyInstance, FastifyPluginOptions } from "fastify";
import type { ZodTypeProvider } from "fastify-type-provider-zod";

import { favoriteParamsSchema } from "../utils/validation/validateUserActions.js";
import { authHook } from "../middlewares/authHook.js";

import {
  getFavoriteController,
  addFavoriteController,
  removeFavoriteController,
  favoritesController
} from "../controllers/user/favorites/favorites.js";

const UserRoutes = async (
  fastify: FastifyInstance,
  options: FastifyPluginOptions,
) => {
  const app = fastify.withTypeProvider<ZodTypeProvider>();

  app.get(
    "/favorites/:product_id",
    {
      preHandler: [authHook],
      schema: {
        params: favoriteParamsSchema,
      },
    },
    (request, reply) =>
      getFavoriteController(request, reply, fastify.supabase),
  );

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
};

export default UserRoutes;