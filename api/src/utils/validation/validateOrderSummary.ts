import { z } from "zod";

export const orderSummaryParamsSchema = z.object({
  order_id: z.uuid(),
});