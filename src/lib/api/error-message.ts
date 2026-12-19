import { UserFacingError } from '@/lib/api/api-error';

/** Human-readable message for UI; never exposes raw error objects or stack text. */
export function errorMessage(err: unknown, fallback: string): string {
  if (err instanceof UserFacingError && err.message.trim()) {
    return err.message;
  }
  return fallback;
}
