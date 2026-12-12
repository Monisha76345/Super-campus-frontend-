import Constants from 'expo-constants';
import * as Device from 'expo-device';
import { Platform } from 'react-native';

function requiredPublicEnv(name: string): string {
  const value = process.env[name]?.trim();
  if (!value) {
    throw new Error(`${name} is not set`);
  }
  return value;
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
  get apiUrl(): string {
    return resolveHost(requiredPublicEnv('EXPO_PUBLIC_API_URL').replace(/\/$/, ''));
  },
  get tenantId(): string {
    return requiredPublicEnv('EXPO_PUBLIC_TENANT_ID');
  },
  get emailDomain(): string {
    return process.env.EXPO_PUBLIC_EMAIL_DOMAIN?.trim() || 'nmit.ac.in';
  },
};
