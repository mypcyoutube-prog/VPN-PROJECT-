const { z } = require('zod');

const idParamSchema = z.object({
  id: z.string().uuid(),
});

const sourceUpdateSchema = z
  .object({
    isEnabled: z.boolean().optional(),
    syncIntervalMin: z.coerce.number().int().min(1).max(10080).optional(),
    // Comma-separated country codes, e.g. "US,DE,GB"; null clears the filter.
    countryFilter: z.string().trim().max(500).nullable().optional(),
  })
  .refine((data) => Object.keys(data).length > 0, {
    message: 'At least one field is required',
  });

const syncNowSchema = z
  .object({
    sourceId: z.string().uuid().optional(),
  })
  .optional();

module.exports = { idParamSchema, sourceUpdateSchema, syncNowSchema };
