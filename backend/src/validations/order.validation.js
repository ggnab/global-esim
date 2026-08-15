const { z } = require("zod");

const createOrderSchema = z.object({
  items: z
    .array(
      z.object({
        simPlanId: z.string().trim().min(1),
        quantity: z.coerce.number().int().min(1).max(20).default(1),
      }),
    )
    .min(1),
  paymentMethod: z.enum(["bank_transfer", "cod"]),
});

const orderIdParamsSchema = z.object({ orderId: z.string().trim().min(1) });

const adminOrdersQuerySchema = z.object({
  page: z.coerce.number().int().positive().optional(),
  limit: z.coerce.number().int().positive().max(100).optional(),
  status: z.enum(["pending_payment", "paid", "cancelled"]).optional(),
});

module.exports = { createOrderSchema, orderIdParamsSchema, adminOrdersQuerySchema };
