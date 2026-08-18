import AsyncStorage from '@react-native-async-storage/async-storage';
import * as SecureStore from 'expo-secure-store';
import { Platform } from 'react-native';

export const STORAGE_KEYS = {
  records: 'ap_records',
  devices: 'ap_devices',
  users: 'ap_users',
  session: 'ap_session',
  seedVersion: 'ap_seed_version',
  simulationEnabled: 'ap_simulation_enabled',
  lastSyncAt: 'ap_last_sync_at',
} as const;

const SECURE_SESSION_KEY = 'ap_secure_session';

async function storageGet(key: string): Promise<string | null> {
  if (Platform.OS === 'web') {
    try {
      return typeof localStorage !== 'undefined' ? localStorage.getItem(key) : null;
    } catch {
      return null;
    }
  }
  return AsyncStorage.getItem(key);
}

async function storageSet(key: string, value: string): Promise<void> {
  if (Platform.OS === 'web') {
    try {
      if (typeof localStorage !== 'undefined') localStorage.setItem(key, value);
    } catch (e) {
      console.error('localStorage unavailable', e);
    }
    return;
  }
  await AsyncStorage.setItem(key, value);
}

async function storageRemove(key: string): Promise<void> {
  if (Platform.OS === 'web') {
    try {
      if (typeof localStorage !== 'undefined') localStorage.removeItem(key);
    } catch {
      // noop
    }
    return;
  }
  await AsyncStorage.removeItem(key);
}

export async function loadJSON<T>(key: string): Promise<T | null> {
  const raw = await storageGet(key);
  if (!raw) return null;
  try {
    return JSON.parse(raw) as T;
  } catch {
    return null;
  }
}

export async function saveJSON(key: string, value: unknown): Promise<void> {
  await storageSet(key, JSON.stringify(value));
}

export async function removeItem(key: string): Promise<void> {
  await storageRemove(key);
}

export async function getSessionToken(): Promise<string | null> {
  if (Platform.OS === 'web') return storageGet(SECURE_SESSION_KEY);
  return SecureStore.getItemAsync(SECURE_SESSION_KEY);
}

export async function setSessionToken(token: string): Promise<void> {
  if (Platform.OS === 'web') {
    await storageSet(SECURE_SESSION_KEY, token);
    return;
  }
  await SecureStore.setItemAsync(SECURE_SESSION_KEY, token, {
    keychainAccessible: SecureStore.WHEN_UNLOCKED_THIS_DEVICE_ONLY,
  });
}

export async function clearSessionToken(): Promise<void> {
  if (Platform.OS === 'web') {
    await storageRemove(SECURE_SESSION_KEY);
    return;
  }
  await SecureStore.deleteItemAsync(SECURE_SESSION_KEY);
}

export const platformStorage = {
  getItem: (key: string) => storageGet(key),
  setItem: (key: string, value: string) => storageSet(key, value),
  removeItem: (key: string) => storageRemove(key),
};