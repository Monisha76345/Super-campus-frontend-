import type { z } from 'zod';

import type {
  directoryRecordSchema,
  importBatchResultSchema,
  importRowErrorSchema,
  pendingAlumnusSchema,
} from '@/features/admin/schemas/admin.schema';

export type DirectoryRecord = z.infer<typeof directoryRecordSchema>;
export type PendingAlumnus = z.infer<typeof pendingAlumnusSchema>;
export type ImportRowError = z.infer<typeof importRowErrorSchema>;
export type ImportBatchResult = z.infer<typeof importBatchResultSchema>;

/** A spreadsheet picked from the device for directory import. */
export type DirectoryImportFile = {
  uri: string;
  name: string;
  size?: number;
  mimeType?: string;
};
