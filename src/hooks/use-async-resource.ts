import { SetStateAction, useCallback, useEffect, useRef, useState } from 'react';

import { errorMessage } from '@/lib/api/error-message';

export type AsyncResource<T> = {
  data: T | undefined;
  isLoading: boolean;
  isRefreshing: boolean;
  error: string | null;
  refetch: () => Promise<void>;
  /** Background reload (polling, after a mutation) that keeps the pull-to-refresh spinner hidden. */
  revalidate: () => Promise<void>;
  /** Local patch after a mutation, so only the changed data is refreshed. */
  setData: (update: SetStateAction<T | undefined>) => void;
};

type Loader<T> = () => Promise<T>;

type Settled<T> = {
  source: Loader<T> | null;
  data: T | undefined;
  error: string | null;
};

/**
 * Loads one server resource and owns its loading / error / data state.
 * Pass `null` as `load` while the resource cannot be fetched (e.g. signed out).
 * `load` must be memoized; a new function identity triggers a reload.
 */
export function useAsyncResource<T>(load: Loader<T> | null, fallbackError: string): AsyncResource<T> {
  const [settled, setSettled] = useState<Settled<T>>({ source: null, data: undefined, error: null });
  const [isRefreshing, setIsRefreshing] = useState(false);
  const latestRequest = useRef(0);

  const fetchInto = useCallback(
    async (source: Loader<T>) => {
      const requestId = ++latestRequest.current;
      try {
        const data = await source();
        if (requestId === latestRequest.current) setSettled({ source, data, error: null });
      } catch (err) {
        if (requestId === latestRequest.current) {
          setSettled((prev) => ({ source, data: prev.data, error: errorMessage(err, fallbackError) }));
        }
      }
    },
    [fallbackError],
  );

  useEffect(() => {
    if (!load) return;
    void fetchInto(load);
    return () => {
      // Invalidate in-flight requests so a late response never lands after unmount / param change.
      latestRequest.current += 1;
    };
  }, [load, fetchInto]);

  const refetch = useCallback(async () => {
    if (!load) return;
    setIsRefreshing(true);
    await fetchInto(load);
    setIsRefreshing(false);
  }, [load, fetchInto]);

  const revalidate = useCallback(async () => {
    if (load) await fetchInto(load);
  }, [load, fetchInto]);

  const setData = useCallback((update: SetStateAction<T | undefined>) => {
    setSettled((prev) => ({
      ...prev,
      data: typeof update === 'function' ? (update as (current: T | undefined) => T | undefined)(prev.data) : update,
    }));
  }, []);

  const isCurrent = load !== null && settled.source === load;

  return {
    data: isCurrent ? settled.data : undefined,
    isLoading: load !== null && !isCurrent,
    isRefreshing,
    error: isCurrent ? settled.error : null,
    refetch,
    revalidate,
    setData,
  };
}
