import AsyncStorage from '@react-native-async-storage/async-storage';
import { getDateKey } from '@/hooks/dateKeys';

const keyAttempts = (dateKey: string) => `pin:attempts:${dateKey}`;
const keyLockUntil = (dateKey: string) => `pin:lockUntil:${dateKey}`;
const KEY_UNLOCKED = 'pin:unlocked';

export async function getTodayKey(): Promise<string> {
  return getDateKey(new Date());
}

export async function getAttemptsToday(): Promise<number> {
  const today = await getTodayKey();
  const raw = await AsyncStorage.getItem(keyAttempts(today));
  return raw ? Number(raw) : 0;
}

export async function incrementAttempts(): Promise<number> {
  const today = await getTodayKey();
  const current = await getAttemptsToday();
  const next = current + 1;
  await AsyncStorage.setItem(keyAttempts(today), String(next));
  return next;
}

export async function resetAttempts(): Promise<void> {
  const today = await getTodayKey();
  await AsyncStorage.removeItem(keyAttempts(today));
}

export async function getLockUntil(): Promise<number | null> {
  const today = await getTodayKey();
  const raw = await AsyncStorage.getItem(keyLockUntil(today));
  return raw ? Number(raw) : null;
}

export async function setLockUntil(timestampMs: number): Promise<void> {
  const today = await getTodayKey();
  await AsyncStorage.setItem(keyLockUntil(today), String(timestampMs));
}

export async function clearLock(): Promise<void> {
  const today = await getTodayKey();
  await AsyncStorage.removeItem(keyLockUntil(today));
}

export async function setUnlocked(unlocked: boolean): Promise<void> {
  await AsyncStorage.setItem(KEY_UNLOCKED, unlocked ? 'true' : 'false');
}

export async function isUnlocked(): Promise<boolean> {
  const val = await AsyncStorage.getItem(KEY_UNLOCKED);
  return val === 'true';
}

export function computeLockSeconds(attempts: number): number | null {
  if (attempts > 0 && attempts % 3 === 0) {
    const step = Math.floor(attempts / 3); // 1,2,3...
    return 25 * Math.pow(2, step - 1);
  }
  return null;
}

