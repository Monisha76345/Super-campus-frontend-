import { z } from 'zod';

export const referralInfoSchema = z.object({
  code: z.string().min(1),
  sourceUrl: z.string().optional(),
  appliedAt: z.string(),
});
