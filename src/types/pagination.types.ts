import type { z } from 'zod';

import type { apiPaginationSchema, paginationMetaSchema } from '@/lib/api/pagination';

export type PaginationMeta = z.infer<typeof paginationMetaSchema>;

export type PaginatedResponse<T> = {
  data: T[];
  meta?: Partial<PaginationMeta>;
};

/** `metadata.pagination` returned by paginated list endpoints. */
export type ApiPagination = z.infer<typeof apiPaginationSchema>;

export type ApiResult<T> = {
  data: T;
  pagination: ApiPagination | null;
};

/** One validated page of a list, as returned by feature `api/` functions. */
export type Page<T> = {
  items: T[];
  pagination: ApiPagination | null;
};
