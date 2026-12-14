import {useCallback, useState} from 'react';

export const storage = {
  get(key: string): string | null {
    try {
      return localStorage.getItem(key);
    } catch {
      return null;
    }
  },
  set(key: string, value: string | null) {
    try {
      if (value == null) localStorage.removeItem(key);
      else localStorage.setItem(key, value);
    } catch {}
  },
  getJson<T>(key: string, fallback: T): T {
    try {
      return JSON.parse(storage.get(key) ?? '') as T;
    } catch {
      return fallback;
    }
  },
  setJson(key: string, value: unknown) {
    storage.set(key, JSON.stringify(value));
  },
};

/** useState backed by localStorage. Values failing `valid` fall back to `fallback`. */
export function useStoredState<T extends string>(
  key: string,
  fallback: T,
  valid: (v: string) => v is T = (_): _ is T => true,
): [T, (v: T) => void] {
  const [value, setValue] = useState<T>(() => {
    const stored = storage.get(key);
    return stored != null && valid(stored) ? stored : fallback;
  });
  const set = useCallback(
    (v: T) => {
      storage.set(key, v);
      setValue(v);
    },
    [key],
  );
  return [value, set];
}
