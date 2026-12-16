import { z } from "zod";

export const favoriteParamsSchema = z.object({
  product_id: z.uuid(),
});

export type FavoriteParams = z.infer<typeof favoriteParamsSchema>;