/**
 * One small value of `localStorage` that a page shows and changes: read once, kept in step with other
 * tabs, and good for the page's life when storage is blocked. `parse` gets what was stored (`null`
 * when there is nothing, or it is not JSON) and always returns a usable value.
 */
import { useSyncExternalStore } from 'react';

export interface Stored<T> {
  get(): T;
  set(value: T): void;
  use(): T;
}

export function stored<T>(key: string, parse: (raw: unknown) => T): Stored<T> {
  let current: { value: T } | null = null;
  const listeners = new Set<() => void>();
  const read = (): T => {
    let raw: unknown = null;
    try {
      raw = JSON.parse(window.localStorage.getItem(key) ?? 'null');
    } catch {
      // Blocked storage, or not ours: as if nothing was stored.
    }
    return parse(raw);
  };
  const get = (): T => (current ??= { value: read() }).value;
  const tell = () => listeners.forEach((l) => l());
  if (typeof window !== 'undefined')
    window.addEventListener('storage', (e) => {
      if (e.key !== key && e.key !== null) return;
      current = null;
      tell();
    });
  return {
    get,
    set(value) {
      current = { value };
      try {
        window.localStorage.setItem(key, JSON.stringify(value));
      } catch {
        // Storage blocked: the value lasts for this page only.
      }
      tell();
    },
    use: () =>
      useSyncExternalStore(
        (l) => {
          listeners.add(l);
          return () => listeners.delete(l);
        },
        get,
        get,
      ),
  };
}
