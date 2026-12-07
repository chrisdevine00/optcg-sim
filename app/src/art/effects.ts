import { useSyncExternalStore } from 'react';

/**
 * "Effects" (owner, 2026-11-30: "make the game more exciting when things happen"): foil on rare
 * cards, hit and K.O. bursts, the turn banner, the win celebration, the tutorial's pulses.
 * `full` is the default; `calm` turns all of it off. Stored in this browser only; cosmetic.
 *
 * The stylesheets key on one class on the root element, `fx`, present only when effects are full
 * AND motion is not reduced (the system setting, or the app's own `data-motion="reduced"`). So no
 * effect rule needs its own reduced-motion twin: without `fx` there is nothing to reduce. The
 * static part of foil (a still sheen) keys on `data-fx="full"` alone.
 */
export type FxMode = 'full' | 'calm';
export const FX_MODES: { v: FxMode; label: string }[] = [
  { v: 'full', label: 'Full (foil, bursts, banners)' },
  { v: 'calm', label: 'Calm (none)' },
];
export const FX_KEY = 'optcg.fx.v1';
const isMode = (v: unknown): v is FxMode => v === 'full' || v === 'calm';

function read(): FxMode {
  try {
    const v = window.localStorage.getItem(FX_KEY);
    return isMode(v) ? v : 'full';
  } catch {
    return 'full';
  }
}

let mode: FxMode | null = null;
const listeners = new Set<() => void>();

export function getFx(): FxMode {
  if (mode === null) mode = typeof window === 'undefined' ? 'full' : read();
  return mode;
}

/** True when motion is reduced: the app's own `data-motion` setting, else the system's. */
export const motionReduced = (): boolean => {
  const m = document.documentElement.dataset.motion;
  if (m === 'reduced') return true;
  if (m === 'full') return false;
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
};

/** True when moving effects may play now (the `fx` class is on the root element). */
export const fxOn = (): boolean =>
  typeof document !== 'undefined' && document.documentElement.classList.contains('fx');

let watching = false;
/** Put the setting on the root element, and keep it in step with the motion settings. */
export function applyFx() {
  if (typeof document === 'undefined') return;
  const root = document.documentElement;
  const m = getFx();
  root.dataset.fx = m;
  root.classList.toggle('fx', m === 'full' && !motionReduced());
  if (watching) return;
  watching = true;
  window.matchMedia('(prefers-reduced-motion: reduce)').addEventListener('change', applyFx);
  new MutationObserver(applyFx).observe(root, {
    attributes: true,
    attributeFilter: ['data-motion'],
  });
}

export function setFx(next: FxMode) {
  mode = next;
  try {
    window.localStorage.setItem(FX_KEY, next);
  } catch {
    // Storage blocked: the choice lasts for this page only.
  }
  applyFx();
  listeners.forEach((l) => l());
}

export function useFx(): FxMode {
  return useSyncExternalStore(
    (l) => {
      listeners.add(l);
      return () => listeners.delete(l);
    },
    getFx,
    () => 'full' as FxMode,
  );
}

/** Which foil a card gets: Secret Rares gold, Leaders, Super Rares and alternate arts holo. */
export function foilOf(rarity: string, artworkId: string | undefined): 'gold' | 'holo' | undefined {
  if (rarity === 'SEC') return 'gold';
  if (rarity === 'SR' || rarity === 'L' || /_p\d+/.test(artworkId ?? '')) return 'holo';
  return undefined;
}
