"use client";

import { useCallback, useSyncExternalStore } from "react";

/**
 * SSR-safe localStorage hook using useSyncExternalStore.
 * Returns the persisted value (or `initial` if none) and a setter.
 *
 * The server snapshot is always null so the initial render matches
 * between server and client (both render `initial`), preventing
 * hydration mismatches. The real value is loaded on the client.
 */
export function useLocalStorage<T>(
  key: string,
  initial: T,
): [T, (value: T | ((prev: T) => T)) => void] {
  const subscribe = useCallback(
    (callback: () => void) => {
      if (typeof window === "undefined") return () => {};
      window.addEventListener("storage", callback);
      return () => window.removeEventListener("storage", callback);
    },
    [],
  );

  const getSnapshot = useCallback(() => {
    if (typeof window === "undefined") return null;
    return localStorage.getItem(key);
  }, [key]);

  const getServerSnapshot = useCallback(() => null, []);

  const stored = useSyncExternalStore(
    subscribe,
    getSnapshot,
    getServerSnapshot,
  );

  let value: T;
  try {
    value = stored !== null ? (JSON.parse(stored) as T) : initial;
  } catch {
    value = initial;
  }

  const setValue = useCallback(
    (newValue: T | ((prev: T) => T)) => {
      if (typeof window === "undefined") return;
      const currentRaw = localStorage.getItem(key);
      let current: T;
      try {
        current =
          currentRaw !== null ? (JSON.parse(currentRaw) as T) : initial;
      } catch {
        current = initial;
      }
      const next =
        typeof newValue === "function"
          ? (newValue as (prev: T) => T)(current)
          : newValue;
      localStorage.setItem(key, JSON.stringify(next));
      // Same-tab updates don't fire the native storage event, so dispatch one.
      window.dispatchEvent(
        new StorageEvent("storage", { key, newValue: JSON.stringify(next) }),
      );
    },
    [key, initial],
  );

  return [value, setValue];
}
