import type { z } from 'zod';

import type { ADMIN_OUTPASS_FILTERS } from '@/features/outpass/constants/outpass.constants';
import type {
  createOutpassFormSchema,
  gateScanInputSchema,
  gateScanResultSchema,
  outpassItemSchema,
  outpassPrefillSchema,
  outpassStatusSchema,
  passTypeSchema,
  reviewOutpassInputSchema,
} from '@/features/outpass/schemas/outpass.schema';

export type OutpassStatus = z.infer<typeof outpassStatusSchema>;
export type PassType = z.infer<typeof passTypeSchema>;
export type OutpassItem = z.infer<typeof outpassItemSchema>;
export type OutpassPrefill = z.infer<typeof outpassPrefillSchema>;
export type GateScanResult = z.infer<typeof gateScanResultSchema>;
export type CreateOutpassForm = z.infer<typeof createOutpassFormSchema>;
export type ReviewOutpassInput = z.infer<typeof reviewOutpassInputSchema>;
export type GateScanInput = z.infer<typeof gateScanInputSchema>;
export type AdminOutpassFilter = (typeof ADMIN_OUTPASS_FILTERS)[number];

export type CreateOutpassInput = {
  destination: string;
  reason: string;
  departureTime: string;
  returnTime: string;
  passType?: PassType;
  roomNumber?: string;
};
