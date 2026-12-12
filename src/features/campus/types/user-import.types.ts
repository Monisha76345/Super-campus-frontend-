export type ImportRowError = {
  row: number;
  message: string;
};

export type ImportBatchResult = {
  id: string;
  fileName: string;
  status: string;
  totalRows: number;
  createdCount: number;
  updatedCount: number;
  skippedCount: number;
  errorCount: number;
  errors: ImportRowError[];
};
