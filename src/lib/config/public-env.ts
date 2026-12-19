import Constants from 'expo-constants';
import * as Device from 'expo-device';
import { Platform } from 'react-native';
import { z } from 'zod';

const publicEnvSchema = z.object({
  EXPO_PUBLIC_API_URL: z
    .string()
    .trim()
    .min(1, 'EXPO_PUBLIC_API_URL is required')
    .refine(
      (value) => {
        try {
          const url = new URL(value);
          return url.protocol === 'http:' || url.protocol === 'https:';
        } catch {
          return false;
        }
      },
      'EXPO_PUBLIC_API_URL must be an absolute http(s) URL including the API prefix',
    ),
  EXPO_PUBLIC_TENANT_ID: z
    .string()
    .trim()
    .min(1, 'EXPO_PUBLIC_TENANT_ID is required')
    .regex(/^[a-z0-9_-]+$/i, 'EXPO_PUBLIC_TENANT_ID must be a campus code (letters, numbers, _ or -)'),
  EXPO_PUBLIC_EMAIL_DOMAIN: z
    .string()
    .trim()
    .min(1, 'EXPO_PUBLIC_EMAIL_DOMAIN is required')
    .transform((value) => value.replace(/^@/, '').toLowerCase())
    .refine((value) => value.includes('.'), 'EXPO_PUBLIC_EMAIL_DOMAIN must look like college.edu'),
  EXPO_PUBLIC_CAMPUS_DISPLAY_NAME: z.string().trim().optional(),
});

const parsed = publicEnvSchema.safeParse({
  EXPO_PUBLIC_API_URL: process.env.EXPO_PUBLIC_API_URL,
  EXPO_PUBLIC_TENANT_ID: process.env.EXPO_PUBLIC_TENANT_ID,
  EXPO_PUBLIC_EMAIL_DOMAIN: process.env.EXPO_PUBLIC_EMAIL_DOMAIN,
  EXPO_PUBLIC_CAMPUS_DISPLAY_NAME: process.env.EXPO_PUBLIC_CAMPUS_DISPLAY_NAME,
});

if (!parsed.success) {
  const details = parsed.error.issues
    .map((issue) => `  ${issue.path.join('.') || '(root)'}: ${issue.message}`)
    .join('\n');
  throw new Error(
    `Invalid Expo public environment variables:\n${details}\nCheck .env against .env.example.`,
  );
}

const env = parsed.data;

/**
 * Resolves localhost / 127.0.0.1 or stale LAN IPs dynamically:
 * - On Android Emulators, rewrites to 10.0.2.2 (host loopback from the emulator).
 * - On physical devices (Expo Go / Dev Client), uses the Expo bundler hostUri LAN IP.
 * - On iOS Simulators / Web, localhost works as-is.
 */
function resolveHost(url: string): string {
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
  get apiUrl(): string {
    return resolveHost(env.EXPO_PUBLIC_API_URL.replace(/\/$/, ''));
  },
  get tenantId(): string {
    return env.EXPO_PUBLIC_TENANT_ID;
  },
  get emailDomain(): string {
    return env.EXPO_PUBLIC_EMAIL_DOMAIN;
  },
  /** Optional marketing/display name; UI falls back to session campusName or "Campus". */
  get campusDisplayName(): string | undefined {
    const value = env.EXPO_PUBLIC_CAMPUS_DISPLAY_NAME?.trim();
    return value || undefined;
  },
};
