import { z } from 'zod';

import {
  GATE_SCAN_TYPES,
  OUTPASS_STATUSES,
  PASS_TYPES,
  REVIEW_DECISIONS,
} from '@/features/outpass/constants/outpass.constants';
import { paginatedSchema } from '@/lib/api/pagination';

export const outpassStatusSchema = z.enum(OUTPASS_STATUSES);
export const passTypeSchema = z.enum(PASS_TYPES);

export const outpassItemSchema = z.object({
  id: z.string(),
  studentId: z.string(),
  studentName: z.string().nullish(),
  usn: z.string().nullish(),
  roomNumber: z.string().nullish(),
  passType: passTypeSchema.nullish(),
  destination: z.string(),
  reason: z.string(),
  departureTime: z.string(),
  returnTime: z.string(),
  status: outpassStatusSchema,
  reviewedBy: z.string().nullish(),
  reviewedAt: z.string().nullish(),
  rejectionReason: z.string().nullish(),
  actualExitTime: z.string().nullish(),
  actualEntryTime: z.string().nullish(),
  qrToken: z.string().nullish(),
  parentPhone: z.string().nullish(),
  createdAt: z.string(),
  updatedAt: z.string().nullish(),
});

export const outpassPageSchema = paginatedSchema(outpassItemSchema);

export const outpassListSchema = z
  .union([
    z.array(outpassItemSchema),
    outpassPageSchema,
    z.object({ items: z.array(outpassItemSchema) }),
  ])
  .transform((value) => (Array.isArray(value) ? value : 'data' in value ? value.data : value.items));

export const outpassPrefillSchema = z.object({
  isHostelite: z.boolean(),
  parentPhone: z.string().nullish(),
  usn: z.string().nullish(),
  fullName: z.string(),
});

export const gateScanResultSchema = z.object({
  actionTaken: z.enum(GATE_SCAN_TYPES),
  outpass: outpassItemSchema,
  parentPhone: z.string().nullish(),
  smsSent: z.boolean(),
  messageText: z.string(),
});

export const createOutpassFormSchema = z
  .object({
    destination: z.string().trim().min(1, 'Please enter a destination.'),
    reason: z.string().trim().min(1, 'Please enter a reason.'),
    departureTime: z.date({ error: 'Please select a departure time.' }),
    returnTime: z.date({ error: 'Please select a return time.' }),
    passType: passTypeSchema,
  })
  .refine((values) => values.returnTime > values.departureTime, {
    path: ['returnTime'],
    message: 'Return time must be after departure time.',
  });

export const reviewOutpassInputSchema = z.object({
  status: z.enum(REVIEW_DECISIONS),
  rejectionReason: z.string().optional(),
});

export const gateScanInputSchema = z.object({
  qrToken: z.string().min(1),
  scanType: z.enum(GATE_SCAN_TYPES).optional(),
});
