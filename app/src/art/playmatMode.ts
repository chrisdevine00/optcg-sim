import { useSyncExternalStore } from 'react';

/**
 * "Playmat mode" (spec 2026-12-22): the whole game on the mat, with no rail. It is on everywhere until
 * the player turns it off (owner, 2026-12-27); from then on the stored choice wins. Stored in this
 * browser only.
 */
export const PLAYMAT_KEY = 'optcg.playmat.v1';

const parse = (v: string | null): boolean | null =>
  v === 'on' ? true : v === 'off' ? false : null;

const read = (): boolean | null => {
  try {
    return parse(window.localStorage.getItem(PLAYMAT_KEY));
  } catch {
    return null;
  }
};

/** The player's own choice; null while they have made none, undefined before the first read. */
let choice: boolean | null | undefined;
const listeners = new Set<() => void>();

function chosen(): boolean | null {
  if (choice === undefined) choice = typeof window === 'undefined' ? null : read();
  return choice;
}

export function getPlaymatMode(): boolean {
  return typeof window !== 'undefined' && (chosen() ?? true);
}

export function setPlaymatMode(next: boolean) {
  choice = next;
  try {
    window.localStorage.setItem(PLAYMAT_KEY, next ? 'on' : 'off');
  } catch {
    // Storage blocked: the choice lasts for this page only.
  }
  listeners.forEach((l) => l());
}

if (typeof window !== 'undefined')
  window.addEventListener('storage', (e) => {
    if (e.key !== PLAYMAT_KEY) return;
    choice = parse(e.newValue);
    listeners.forEach((l) => l());
  });

export function subscribePlaymatMode(l: () => void): () => void {
  listeners.add(l);
  return () => {
    listeners.delete(l);
  };
}

export function usePlaymatMode(): boolean {
  return useSyncExternalStore(subscribePlaymatMode, getPlaymatMode, () => false);
}
