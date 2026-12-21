const { z } = require('zod');

const adsConfigBodySchema = z
  .object({
    platform: z.enum(['ANDROID', 'IOS']),
    adsEnabled: z.boolean().optional(),
    appId: z.string().trim().min(1).max(255).optional(),
    bannerId: z.string().trim().max(255).nullable().optional(),
    interstitialId: z.string().trim().max(255).nullable().optional(),
    rewardedId: z.string().trim().max(255).nullable().optional(),
    nativeId: z.string().trim().max(255).nullable().optional(),
    appOpenId: z.string().trim().max(255).nullable().optional(),
    interstitialIntervalSec: z.coerce.number().int().min(30).max(86400).optional(),
  })
  .refine((data) => Object.keys(data).length > 1, {
    message: 'At least one setting is required',
  });

module.exports = { adsConfigBodySchema };
