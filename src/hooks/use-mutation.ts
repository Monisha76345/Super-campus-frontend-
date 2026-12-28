import { useCallback, useState } from 'react';

import { errorMessage } from '@/lib/api/error-message';

export type Mutation<TArgs extends unknown[], TResult> = {
  /** Runs the mutation. Rejects with the original error so callers can branch on `ApiError.status`. */
  mutate: (...args: TArgs) => Promise<TResult>;
  isPending: boolean;
  error: string | null;
  reset: () => void;
};

/**
 * Owns pending / error state for one server mutation.
 * `run` should be a stable function (an api module function or a memoized callback).
 */
export function useMutation<TArgs extends unknown[], TResult>(
  run: (...args: TArgs) => Promise<TResult>,
  fallbackError: string,
): Mutation<TArgs, TResult> {
  const [pendingCount, setPendingCount] = useState(0);
  const [error, setError] = useState<string | null>(null);

  const mutate = useCallback(
    async (...args: TArgs) => {
      setError(null);
      setPendingCount((count) => count + 1);
      try {
        return await run(...args);
      } catch (err) {
        setError(errorMessage(err, fallbackError));
        throw err;
      } finally {
        setPendingCount((count) => count - 1);
      }
    },
    [run, fallbackError],
  );

  const reset = useCallback(() => setError(null), []);

  return { mutate, isPending: pendingCount > 0, error, reset };
}
