import { z } from 'zod';

export const directoryRecordSchema = z.object({
  usn: z.string(),
  fullName: z.string(),
  collegeEmail: z.string(),
  mobile: z.string().nullable(),
  parentPhone: z.string().nullable(),
  role: z.string(),
  isHostelite: z.boolean(),
  status: z.string(),
});

export const pendingAlumnusSchema = z.object({
  id: z.string(),
  usn: z.string(),
  fullName: z.string(),
  collegeEmail: z.string().nullish(),
  department: z.string().nullish(),
  batch: z.string().nullish(),
  mobile: z.string().nullish(),
  status: z.string().nullish(),
  updatedAt: z.string().nullish(),
  createdAt: z.string().nullish(),
});

/** The pending-alumni endpoint has returned a bare array, `{ data }`, and `{ items }`. */
export const pendingAlumniListSchema = z
  .union([
    z.array(pendingAlumnusSchema),
    z.object({ data: z.array(pendingAlumnusSchema) }),
    z.object({ items: z.array(pendingAlumnusSchema) }),
  ])
  .transform((value) => (Array.isArray(value) ? value : 'data' in value ? value.data : value.items));

export const importRowErrorSchema = z.object({
  row: z.number(),
  message: z.string(),
});

export const importBatchResultSchema = z.object({
  id: z.string(),
  fileName: z.string(),
  status: z.string(),
  totalRows: z.number(),
  createdCount: z.number(),
  updatedCount: z.number(),
  skippedCount: z.number(),
  errorCount: z.number(),
  errors: z.array(importRowErrorSchema),
});

export const directoryLookupSchema = z.string().trim().min(1, 'Enter a student USN to look up.');
export const parentPhoneSchema = z.string().trim().min(1, 'Enter a valid parent phone number.');
