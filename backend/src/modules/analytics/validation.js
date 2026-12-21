const { z } = require('zod');

const connectionBodySchema = z.object({
  action: z.enum(['connect', 'disconnect']),
  serverId: z.string().uuid().optional(),
  connectionLogId: z.string().uuid().optional(),
});

const analyticsQuerySchema = z.object({
  days: z.coerce.number().int().min(1).max(90).default(14),
});

module.exports = { connectionBodySchema, analyticsQuerySchema };
