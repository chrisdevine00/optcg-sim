import { useSyncExternalStore } from 'react';

/**
 * "Playmat mode" (spec 2026-12-22): the whole game on the mat, with no rail. The device decides
 * until the player sets it; from then on the stored choice wins. Stored in this browser only.
 */
export const PLAYMAT_KEY = 'optcg.playmat.v1';

/** Off until the mode is finished: only a stored 'on' turns it on. */
export const DEVICE_DEFAULT_ON = false as boolean;

/** On for a touch tablet: an iPad with a trackpad still counts; a phone is under 700 px. */
export function defaultPlaymatMode(env: {
  touchPoints: number;
  screenW: number;
  screenH: number;
}): boolean {
  return env.touchPoints > 0 && Math.min(env.screenW, env.screenH) >= 700;
}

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
let byDevice: boolean | undefined;
const listeners = new Set<() => void>();

function chosen(): boolean | null {
  if (choice === undefined) choice = typeof window === 'undefined' ? null : read();
  return choice;
}

export function playmatIsSet(): boolean {
  return chosen() !== null;
}

export function getPlaymatMode(): boolean {
  if (typeof window === 'undefined') return false;
  byDevice ??=
    DEVICE_DEFAULT_ON &&
    defaultPlaymatMode({
      touchPoints: navigator.maxTouchPoints,
      screenW: window.screen.width,
      screenH: window.screen.height,
    });
  return chosen() ?? byDevice;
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
