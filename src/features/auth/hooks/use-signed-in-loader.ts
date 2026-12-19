import { useMemo } from 'react';

import { useSessionAuth } from '@/features/auth/hooks/use-session-auth';

/**
 * Wraps a loader for `useAsyncResource`: `null` while signed out, and a new identity
 * whenever the signed-in account changes so the resource reloads for that account.
 */
export function useSignedInLoader<T>(load: () => Promise<T>, enabled = true): (() => Promise<T>) | null {
  const session = useSessionAuth();
  return useMemo(() => (session && enabled ? () => load() : null), [session, enabled, load]);
}
