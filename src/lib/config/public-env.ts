import Constants from 'expo-constants';
import * as Device from 'expo-device';
import { Platform } from 'react-native';
import { z } from 'zod';

const DEFAULT_EMAIL_DOMAIN = 'nmit.ac.in';
const DEFAULT_ALLOWED_EMAIL_DOMAINS = 'nmit.ac.in,nitte.edu.in';

const publicEnvSchema = z.object({
  EXPO_PUBLIC_API_URL: z.string().trim().url('EXPO_PUBLIC_API_URL must be a full URL'),
  EXPO_PUBLIC_TENANT_ID: z.string().trim().min(1, 'EXPO_PUBLIC_TENANT_ID is not set'),
  EXPO_PUBLIC_EMAIL_DOMAIN: z.string().trim().min(1).default(DEFAULT_EMAIL_DOMAIN),
  EXPO_PUBLIC_ALLOWED_EMAIL_DOMAINS: z.string().trim().min(1).default(DEFAULT_ALLOWED_EMAIL_DOMAINS),
  EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID: z.string().trim().optional(),
  EXPO_PUBLIC_GOOGLE_IOS_CLIENT_ID: z.string().trim().optional(),
});

// Expo only inlines static `process.env.EXPO_PUBLIC_*` reads, so each variable is listed explicitly.
const rawEnv = publicEnvSchema.parse({
  EXPO_PUBLIC_API_URL: process.env.EXPO_PUBLIC_API_URL,
  EXPO_PUBLIC_TENANT_ID: process.env.EXPO_PUBLIC_TENANT_ID,
  EXPO_PUBLIC_EMAIL_DOMAIN: process.env.EXPO_PUBLIC_EMAIL_DOMAIN || undefined,
  EXPO_PUBLIC_ALLOWED_EMAIL_DOMAINS: process.env.EXPO_PUBLIC_ALLOWED_EMAIL_DOMAINS || undefined,
  EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID: process.env.EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID || undefined,
  EXPO_PUBLIC_GOOGLE_IOS_CLIENT_ID: process.env.EXPO_PUBLIC_GOOGLE_IOS_CLIENT_ID || undefined,
});

function parseEmailDomains(raw: string): readonly string[] {
  return raw
    .split(',')
    .map((domain) => domain.trim().toLowerCase().replace(/^@/, ''))
    .filter(Boolean);
}

/**
 * Resolves localhost / 127.0.0.1 or stale LAN IPs dynamically:
 * - On Android Emulators, rewrites to 10.0.2.2 (host loopback from the emulator).
 * - On physical devices (Expo Go / Dev Client), uses the Expo bundler hostUri LAN IP.
 * - On iOS Simulators / Web, localhost works as-is.
 */
function resolveHost(url: string): string {
  // Only rewrite localhost or IP-based URLs. Never replace public domain names.
  const configuredHost = url.match(/:\/\/([^/:]+)/)?.[1];
  const isLocalOrIp =
    configuredHost === 'localhost' ||
    configuredHost === '127.0.0.1' ||
    /^\d{1,3}(?:\.\d{1,3}){3}$/.test(configuredHost ?? '');

  if (!isLocalOrIp) {
    return url;
  }

  // 1. Android emulator: map loopback → 10.0.2.2 (host machine). Keep explicit LAN IPs as-is
  //    so a Mac Wi‑Fi address still works when the 10.0.2.2 alias fails.
  if (
    Platform.OS === 'android' &&
    !Device.isDevice &&
    (configuredHost === 'localhost' || configuredHost === '127.0.0.1')
  ) {
    return url.replace(/:\/\/[^/:]+/, '://10.0.2.2');
  }

  // 2. Physical device: follow the Expo bundler host so it tracks the Mac's current LAN IP.
  const hostUri = Constants.expoConfig?.hostUri;
  if (hostUri && Device.isDevice) {
    const hostIp = hostUri.split(':')[0];
    if (hostIp) {
      return url.replace(/:\/\/[^/:]+/, `://${hostIp}`);
    }
  }

  return url;
}

export const publicEnv = {
  apiUrl: resolveHost(rawEnv.EXPO_PUBLIC_API_URL.replace(/\/$/, '')),
  tenantId: rawEnv.EXPO_PUBLIC_TENANT_ID,
  emailDomain: rawEnv.EXPO_PUBLIC_EMAIL_DOMAIN,
  allowedEmailDomains: parseEmailDomains(rawEnv.EXPO_PUBLIC_ALLOWED_EMAIL_DOMAINS),
  googleWebClientId: rawEnv.EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID || undefined,
  googleIosClientId: rawEnv.EXPO_PUBLIC_GOOGLE_IOS_CLIENT_ID || undefined,
} as const;
