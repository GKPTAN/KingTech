import { z } from "zod";

export const favoriteParamsSchema = z.object({
  product_id: z.uuid(),
});

export type FavoriteParams = z.infer<typeof favoriteParamsSchema>;

export const updateCartQuantitySchema = z.object({
  quantity: z.coerce.number()
    .int()
    .min(1)
    .max(99),
});