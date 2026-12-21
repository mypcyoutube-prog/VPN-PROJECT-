const { z } = require('zod');

const deviceAuthSchema = z.object({
  deviceId: z.string().trim().min(8).max(128),
});

const adminLoginSchema = z.object({
  email: z.string().trim().email().max(255),
  password: z.string().min(8).max(128),
});

const refreshSchema = z.object({
  refreshToken: z.string().min(10),
});

module.exports = { deviceAuthSchema, adminLoginSchema, refreshSchema };
