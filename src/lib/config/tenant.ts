import { publicEnv } from '@/lib/config/public-env';

export type TenantSource = {
  tenantId?: string | null;
  campusName?: string | null;
};

/**
 * Resolves campus tenant id: session first, then EXPO_PUBLIC_TENANT_ID.
 * Never hardcodes a campus code.
 */
export function resolveTenantId(source?: TenantSource | string | null): string {
  if (typeof source === 'string') {
    const trimmed = source.trim();
    if (trimmed) return trimmed;
    return publicEnv.tenantId;
  }
  const fromSession = source?.tenantId?.trim();
  if (fromSession) return fromSession;
  return publicEnv.tenantId;
}

/**
 * Display name for the active campus. Prefer session/API; generic fallback only.
 */
export function resolveCampusDisplayName(source?: TenantSource | null): string {
  const name = source?.campusName?.replace(/\s*campus\s*/i, '').trim();
  if (name) return name;
  const fromEnv = publicEnv.campusDisplayName?.trim();
  if (fromEnv) return fromEnv;
  return 'Campus';
}

/** Full campus label (keeps "Campus" suffix when useful for UI headers). */
export function resolveCampusLabel(source?: TenantSource | null): string {
  const raw = source?.campusName?.trim();
  if (raw) return raw;
  const fromEnv = publicEnv.campusDisplayName?.trim();
  if (fromEnv) return fromEnv;
  return 'Campus';
}
