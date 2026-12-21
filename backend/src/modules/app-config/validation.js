const { z } = require('zod');

const optionalUrl = z
  .string()
  .trim()
  .url('Must be a valid URL')
  .max(500)
  .nullable()
  .optional();

const appConfigBodySchema = z
  .object({
    minVersion: z.string().trim().min(1).max(20).optional(),
    maintenanceMode: z.boolean().optional(),
    maintenanceMessage: z.string().trim().max(1000).nullable().optional(),
    privacyUrl: optionalUrl,
    termsUrl: optionalUrl,
  })
  .refine((data) => Object.keys(data).length > 0, {
    message: 'At least one field is required',
  });

module.exports = { appConfigBodySchema };
