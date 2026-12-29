import type { FastifyInstance, FastifyPluginOptions } from "fastify";
import type { ZodTypeProvider } from "fastify-type-provider-zod";

import {
  favoriteParamsSchema,
  updateCartQuantitySchema,
} from "../utils/validation/validateUserActions.js";
import { authHook } from "../middlewares/authHook.js";

import {
  addFavoriteController,
  removeFavoriteController,
  favoritesController,
} from "../controllers/user/favorites/favorites.js";
import {
  addCartController,
  getCartController,
  removeAllCartController,
  removeCartController,
  updateCartQuantityController,
} from "../controllers/user/cart/cart.js";
import { checkoutController } from "../controllers/user/orders/checkout.js";
import { orderSummaryController } from "../controllers/user/orders/orderSummary.js";
import {
  confirmDeliveryController,
  listOrdersController,
} from "../controllers/user/orders/listOrders.js";
import { historyOrdersController } from "../controllers/user/orders/historyOrders.js";
import { createOrderRequestSchema } from "../utils/validation/validateOrderUser.js";
import { orderSummaryParamsSchema } from "../utils/validation/validateOrderSummary.js";

const UserRoutes = async (
  fastify: FastifyInstance,
  options: FastifyPluginOptions,
) => {
  const app = fastify.withTypeProvider<ZodTypeProvider>();

  app.get("/favorites", { preHandler: [authHook] }, (request, reply) =>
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
    (request, reply) => addFavoriteController(request, reply, fastify.supabase),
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
      preHandler: [authHook],
    },
    (request, reply) => getCartController(request, reply, fastify.supabase),
  );

  app.post(
    "/cart/:product_id",
    {
      preHandler: [authHook],
      schema: {
        params: favoriteParamsSchema,
      },
    },
    (request, reply) => addCartController(request, reply, fastify.supabase),
  );

  app.delete(
    "/cart/:product_id",
    {
      preHandler: [authHook],
      schema: {
        params: favoriteParamsSchema,
      },
    },
    (request, reply) => removeCartController(request, reply, fastify.supabase),
  );

  app.delete(
    "/cart",
    {
      preHandler: [authHook],
    },
    (request, reply) =>
      removeAllCartController(request, reply, fastify.supabase),
  );

  app.get(
    "/orders",
    {
      preHandler: [authHook],
    },
    (request, reply) => listOrdersController(request, reply, fastify.supabase),
  );

  app.get("/orders/history", { preHandler: [authHook] }, (request, reply) =>
    historyOrdersController(request, reply, fastify.supabase),
  );

  app.post(
    "/orders/:order_id/confirm_delivery",
    {
      preHandler: [authHook],
      schema: {
        params: orderSummaryParamsSchema,
      },
    },
    (request, reply) =>
      confirmDeliveryController(request, reply, fastify.supabase),
  );

  app.post(
    "/orders/checkout",
    {
      preHandler: [authHook],
      schema: {
        body: createOrderRequestSchema,
      },
    },
    (request, reply) => checkoutController(request, reply, fastify.supabase),
  );

  app.patch(
    "/cart/:product_id",
    {
      preHandler: [authHook],
      schema: {
        params: favoriteParamsSchema,
        body: updateCartQuantitySchema,
      },
    },
    (request, reply) =>
      updateCartQuantityController(request, reply, fastify.supabase),
  );

  app.get(
    "/orders/:order_id/summary",
    {
      preHandler: [authHook],
      schema: {
        params: orderSummaryParamsSchema,
      },
    },
    (request, reply) =>
      orderSummaryController(request, reply, fastify.supabase),
  );
};

export default UserRoutes;
