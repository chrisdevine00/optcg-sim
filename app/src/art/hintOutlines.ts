import { useSyncExternalStore } from 'react';

/**
 * "Hint outlines" (design revisions, slice 4): the quiet ring and the small action mark on every
 * card or pile you can act on. Off removes both; the selection, the battle marks, the keyboard
 * focus ring and a hint you ask the coach for stay. Stored in this browser only.
 */
export const HINTS_KEY = 'optcg.hints.v1';

const read = (): boolean => {
  try {
    return window.localStorage.getItem(HINTS_KEY) !== 'off';
  } catch {
    return true;
  }
};

let on: boolean | null = null;
const listeners = new Set<() => void>();

export function getHintOutlines(): boolean {
  if (on === null) on = typeof window === 'undefined' ? true : read();
  return on;
}

export function setHintOutlines(next: boolean) {
  on = next;
  try {
    window.localStorage.setItem(HINTS_KEY, next ? 'on' : 'off');
  } catch {
    // Storage blocked: the choice lasts for this page only.
  }
  listeners.forEach((l) => l());
}

if (typeof window !== 'undefined')
  window.addEventListener('storage', (e) => {
    if (e.key !== HINTS_KEY) return;
    on = e.newValue !== 'off';
    listeners.forEach((l) => l());
  });

export function useHintOutlines(): boolean {
  return useSyncExternalStore(
    (l) => {
      listeners.add(l);
      return () => listeners.delete(l);
    },
    getHintOutlines,
    () => true,
  );
}
