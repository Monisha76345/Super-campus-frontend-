import * as SecureStore from 'expo-secure-store';
import { Platform } from 'react-native';

const SESSION_KEY = 'supercampus.session';

/**
 * In-memory copy of the stored session. Updated synchronously on write/clear so API calls
 * made right after sign-in never read a stale token while SecureStore is still writing.
 */
let cachedRaw: string | null | undefined;

async function readRaw(): Promise<string | null> {
  if (cachedRaw !== undefined) {
    return cachedRaw;
  }
  const raw =
    Platform.OS === 'web'
      ? (globalThis.localStorage?.getItem(SESSION_KEY) ?? null)
      : await SecureStore.getItemAsync(SESSION_KEY);
  cachedRaw ??= raw;
  return cachedRaw;
}

async function writeRaw(value: string): Promise<void> {
  cachedRaw = value;
  if (Platform.OS === 'web') {
    globalThis.localStorage?.setItem(SESSION_KEY, value);
    return;
  }
  await SecureStore.setItemAsync(SESSION_KEY, value);
}

async function removeRaw(): Promise<void> {
  cachedRaw = null;
  if (Platform.OS === 'web') {
    globalThis.localStorage?.removeItem(SESSION_KEY);
    return;
  }
  await SecureStore.deleteItemAsync(SESSION_KEY);
}

export const sessionStorage = {
  async read<T>(): Promise<T | null> {
    const raw = await readRaw();
    if (!raw) {
      return null;
    }
    try {
      return JSON.parse(raw) as T;
    } catch {
      await removeRaw();
      return null;
    }
  },
  async write<T>(value: T): Promise<void> {
    await writeRaw(JSON.stringify(value));
  },
  async clear(): Promise<void> {
    await removeRaw();
  },
};
