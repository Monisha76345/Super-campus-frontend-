import { useCallback } from 'react';

import { useSessionAuth } from '@/features/auth/hooks/use-session-auth';
import { credentialHeaders } from '@/lib/api/api-client';

export type AuthedImageSource = { uri: string; headers?: Record<string, string> };

/**
 * Image `source` builder for protected media (document-uploader previews), which need the
 * same credentials as API calls. Returns `undefined` for an empty URI.
 */
export function useAuthedImageSource(): (uri: string | null | undefined) => AuthedImageSource | undefined {
  const session = useSessionAuth();
  return useCallback(
    (uri) => {
      if (!uri) return undefined;
      return session ? { uri, headers: credentialHeaders(session.token, session.tenantId) } : { uri };
    },
    [session],
  );
}
