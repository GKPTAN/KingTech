import { z } from "zod";

export const createOrderItemSchema = z.object({
  product_id: z.uuid(),
  quantity: z.coerce.number().int().positive().max(99),
});

export const createOrderAddressSchema = z.object({
  recipient_name: z.string().trim().min(3).max(150),
  cep: z.string().trim().min(8).max(9),
  street: z.string().trim().min(2).max(150),
  number: z.string().trim().min(1).max(20),
  complement: z.string().trim().max(150).optional(),
  neighborhood: z.string().trim().min(2).max(100),
  city: z.string().trim().min(2).max(100),
  state: z.string().trim().min(2).max(100),
});

export const createOrderPaymentSchema = z
  .object({
    method: z.enum(["credit_card", "pix", "boleto"]),
    installments: z.number().int().min(1).max(12).nullable(),
  })
  .superRefine((payment, ctx) => {
    if (
      payment.method === "credit_card" &&
      payment.installments === null
    ) {
      ctx.addIssue({
        code: "custom",
        message: "Parcelas são obrigatórias para cartão",
        path: ["installments"],
      });
    }

    if (
      payment.method !== "credit_card" &&
      payment.installments !== null
    ) {
      ctx.addIssue({
        code: "custom",
        message:
          "Parcelas só devem ser informadas para cartão",
        path: ["installments"],
      });
    }
  });

export const createOrderRequestSchema = z.object({
  items: z.array(createOrderItemSchema).min(1).max(100),
  address: createOrderAddressSchema,
  payment: createOrderPaymentSchema,
});

export type CreateOrderRequest = z.infer<
  typeof createOrderRequestSchema
>;