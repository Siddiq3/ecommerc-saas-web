import { z } from 'zod';

/** Sales pipeline for following up sellers (platform admin only). */
export const LEAD_STAGES = ['new', 'contacted', 'interested', 'follow_up', 'converted', 'not_interested'];

export const adminLeadSchema = z
  .object({
    stage: z.enum(LEAD_STAGES).optional(),
    note: z.string().trim().max(1000).optional(),
    followUpAt: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Use YYYY-MM-DD').nullable().optional(),
  })
  .strict();

/** The most extra free days the admin can give one store in one go: stops a typing slip like 700. */
export const MAX_TRIAL_EXTENSION_DAYS = 90;

export const adminExtendTrialSchema = z
  .object({
    days: z.number().int('Use whole days').min(1, 'Enter at least 1 day').max(MAX_TRIAL_EXTENSION_DAYS, `Enter ${MAX_TRIAL_EXTENSION_DAYS} days or fewer`),
  })
  .strict();
