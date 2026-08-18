const { z } = require("zod");

const updateProfileSchema = z.object({
  name: z.string().trim().min(1).max(120).optional(),
  phone: z.string().trim().max(20).optional(),
  avatar: z.string().trim().max(500).optional(),
  locale: z.string().trim().max(10).optional(),
  timezone: z.string().trim().max(60).optional(),
});

const favoriteSchema = z.object({ productId: z.string().trim().min(1).max(120) });

const paymentMethodSchema = z.object({
  type: z.string().trim().min(1).max(30),
  label: z.string().trim().min(1).max(120),
  provider: z.string().trim().max(60).optional(),
  last4: z.string().trim().max(4).optional(),
  isDefault: z.boolean().optional(),
});

const paymentMethodIdParamsSchema = z.object({ paymentMethodId: z.string().trim().min(1) });
const productIdParamsSchema = z.object({ productId: z.string().trim().min(1) });

module.exports = {
  updateProfileSchema,
  favoriteSchema,
  paymentMethodSchema,
  paymentMethodIdParamsSchema,
  productIdParamsSchema,
};
