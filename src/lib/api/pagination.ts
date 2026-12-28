import { z } from 'zod';

/** Largest `limit` the API accepts; used by screens that show a whole list on one page. */
export const MAX_PAGE_LIMIT = 100;

export const apiPaginationSchema = z.object({
  page: z.number(),
  limit: z.number(),
  total: z.number(),
  totalPages: z.number(),
  hasNextPage: z.boolean(),
  hasPreviousPage: z.boolean(),
});

export const paginationMetaSchema = z.object({
  totalItems: z.number(),
  totalPages: z.number(),
  currentPage: z.number(),
  itemsPerPage: z.number(),
  itemCount: z.number(),
  hasNextPage: z.boolean(),
  hasPreviousPage: z.boolean(),
  firstPage: z.number(),
  lastPage: z.number(),
});

/** `{ data, meta }` envelope returned by paginated list endpoints. */
export function paginatedSchema<TItem extends z.ZodType>(item: TItem) {
  return z.object({
    data: z.array(item),
    meta: paginationMetaSchema.partial().optional(),
  });
}

/** Query for the first page, merged with any extra filters. */
export function firstPageParams(
  extra: Record<string, string | undefined> = {},
  limit: number = MAX_PAGE_LIMIT,
): URLSearchParams {
  const params = new URLSearchParams({ page: '1', limit: String(limit) });
  for (const [key, value] of Object.entries(extra)) {
    if (value !== undefined && value !== '') params.set(key, value);
  }
  return params;
}
