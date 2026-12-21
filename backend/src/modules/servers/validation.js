const { z } = require('zod');

const tierEnum = z.enum(['FREE', 'PREMIUM']);

const idParamSchema = z.object({
  id: z.string().uuid(),
});

const publicListQuerySchema = z.object({
  search: z.string().trim().max(100).optional(),
  countryCode: z.string().trim().length(2).optional(),
});

const adminListQuerySchema = z.object({
  search: z.string().trim().max(100).optional(),
  countryCode: z.string().trim().length(2).optional(),
  tier: tierEnum.optional(),
  source: z.enum(['VPNGATE', 'MANUAL']).optional(),
  isActive: z.enum(['true', 'false']).optional(),
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(20),
});

const serverBodySchema = z.object({
  name: z.string().trim().min(1).max(120),
  country: z.string().trim().min(1).max(80),
  countryCode: z
    .string()
    .trim()
    .length(2)
    .transform((value) => value.toUpperCase()),
  ip: z.string().ip('Invalid IP address'),
  port: z.coerce.number().int().min(1).max(65535).nullable().optional(),
  protocol: z.enum(['OPENVPN', 'WIREGUARD']).default('OPENVPN'),
  config: z.string().min(1),
  username: z.string().max(255).nullable().optional(),
  password: z.string().max(255).nullable().optional(),
  tier: tierEnum.default('PREMIUM'),
});

const serverUpdateSchema = serverBodySchema.partial();

const activeUpdateSchema = z.object({
  isActive: z.boolean(),
});

const tierUpdateSchema = z.object({
  tier: tierEnum,
});

const bulkActiveSchema = z.object({
  ids: z.array(z.string().uuid()).min(1),
  isActive: z.boolean(),
});

module.exports = {
  idParamSchema,
  publicListQuerySchema,
  adminListQuerySchema,
  serverBodySchema,
  serverUpdateSchema,
  activeUpdateSchema,
  tierUpdateSchema,
  bulkActiveSchema,
};
