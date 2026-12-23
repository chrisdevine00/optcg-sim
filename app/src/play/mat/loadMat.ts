/**
 * Loads playmat mode's own controls (MatPlate.tsx), which other players' page does not carry. The
 * board is laid out as a mat only once they are here: a mat without them has no End turn.
 */
import { useSyncExternalStore } from 'react';
import { getPlaymatMode } from '../../art/playmatMode.ts';

type Controls = typeof import('./MatPlate.tsx');

let now: Controls | 'idle' | 'loading' | 'failed' = 'idle';
const listeners = new Set<() => void>();
const set = (next: typeof now) => {
  now = next;
  listeners.forEach((l) => l());
};

/** Starts the load, or tries again after a failure. */
export function loadMat(): void {
  if (now !== 'idle' && now !== 'failed') return;
  set('loading');
  import('./MatPlate.tsx').then(set, matFailed);
}

export const matFailed = () => set('failed');

const subscribe = (l: () => void) => {
  listeners.add(l);
  return () => {
    listeners.delete(l);
  };
};
export const useMatControls = () => useSyncExternalStore(subscribe, () => now);

/**
 * For the routes that have the mat (Play, Watch), as their code runs: with the mode on it loads beside
 * the game, so the mat is there from the first board.
 */
export function loadMatAhead(): void {
  if (getPlaymatMode()) loadMat();
}
