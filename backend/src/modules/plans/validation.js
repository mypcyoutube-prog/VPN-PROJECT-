const { z } = require('zod');

const idParamSchema = z.object({
  id: z.string().uuid(),
});

const planBodySchema = z.object({
  name: z.string().trim().min(1).max(120),
  price: z.coerce.number().min(0).max(100000),
  durationDays: z.coerce.number().int().min(1).max(3650),
  isActive: z.boolean().default(true),
});

const planUpdateSchema = planBodySchema.partial();

module.exports = { idParamSchema, planBodySchema, planUpdateSchema };
