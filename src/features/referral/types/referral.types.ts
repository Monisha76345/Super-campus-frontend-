import type { z } from 'zod';

import type { referralInfoSchema } from '@/features/referral/schemas/referral.schema';

export type ReferralInfo = z.infer<typeof referralInfoSchema>;
