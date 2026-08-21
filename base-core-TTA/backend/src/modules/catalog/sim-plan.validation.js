const { z } = require("zod");

const REGIONS = ["ASIA", "EUROPE", "AMERICAS", "GLOBAL"];

const createSimPlanSchema = z.object({
  id: z
    .string()
    .trim()
    .min(1)
    .max(120)
    .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "id must be a lowercase slug"),
  country: z.string().trim().min(1).max(120),
  countryCode: z.string().trim().max(10).optional(),
  flag: z.string().trim().max(10).optional(),
  region: z.enum(REGIONS),
  title: z.string().trim().min(1).max(200),
  dataAmount: z.string().trim().max(120).optional(),
  dataAmountGb: z.coerce.number().min(0).optional(),
  validityDays: z.coerce.number().min(0).optional(),
  networkSpeed: z.string().trim().max(60).optional(),
  carriers: z.array(z.string().trim().max(60)).optional(),
  priceVnd: z.coerce.number().min(0),
  originalPriceVnd: z.coerce.number().min(0).optional(),
  features: z.array(z.string().trim().max(120)).optional(),
  coverageDetails: z.string().trim().max(1000).optional(),
  isBestSeller: z.boolean().optional(),
  rating: z.coerce.number().min(0).max(5).optional(),
  reviewsCount: z.coerce.number().min(0).optional(),
});

const updateSimPlanSchema = createSimPlanSchema.omit({ id: true }).partial();

const listQuerySchema = z.object({
  region: z.enum(REGIONS).optional(),
  search: z.string().trim().max(120).optional(),
});

const planIdParamsSchema = z.object({ planId: z.string().trim().min(1).max(120) });

module.exports = { createSimPlanSchema, updateSimPlanSchema, listQuerySchema, planIdParamsSchema };
