const { z } = require('zod');

const idParamSchema = z.object({
  id: z.string().uuid(),
});

const userQuerySchema = z.object({
  search: z.string().trim().max(100).optional(),
  tier: z.enum(['FREE', 'PREMIUM']).optional(),
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(20),
});

const userTierUpdateSchema = z.object({
  tier: z.enum(['FREE', 'PREMIUM']),
  premiumUntil: z
    .string()
    .datetime()
    .nullable()
    .optional()
    .transform((value) => (value ? new Date(value) : value)),
});

module.exports = { idParamSchema, userQuerySchema, userTierUpdateSchema };
