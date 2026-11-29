import { useSyncExternalStore } from 'react';

/**
 * "Card faces" (card-face-study.md §6, M11): how a card is drawn everywhere in the app (board, hand, previews, browser and deck grids, Meta, guides),
 * trigger reveals and drills. `full` is the whole scan (SAMPLE watermark included, the owner's default),
 * `window` the clean art window (treatment C), `text` the text-first face (treatment B). Stored in this
 * browser only; purely cosmetic.
 */
export type FaceMode = 'full' | 'window' | 'text';
export const FACE_MODES: { v: FaceMode; label: string }[] = [
  { v: 'full', label: 'Full card' },
  { v: 'window', label: 'Art window' },
  { v: 'text', label: 'Text first' },
];
export const FACE_KEY = 'optcg.faces.v1';
export const DEFAULT_FACE: FaceMode = 'full';

const isMode = (v: unknown): v is FaceMode => v === 'full' || v === 'window' || v === 'text';

function read(): FaceMode {
  try {
    const v = window.localStorage.getItem(FACE_KEY);
    return isMode(v) ? v : DEFAULT_FACE;
  } catch {
    return DEFAULT_FACE;
  }
}

let mode: FaceMode | null = null;
const listeners = new Set<() => void>();

export function getFaceMode(): FaceMode {
  if (mode === null) mode = typeof window === 'undefined' ? DEFAULT_FACE : read();
  return mode;
}

export function setFaceMode(next: FaceMode) {
  mode = next;
  try {
    window.localStorage.setItem(FACE_KEY, next);
  } catch {
    // Storage blocked: the choice lasts for this page only.
  }
  listeners.forEach((l) => l());
}

if (typeof window !== 'undefined')
  window.addEventListener('storage', (e) => {
    if (e.key !== FACE_KEY) return;
    mode = isMode(e.newValue) ? e.newValue : DEFAULT_FACE;
    listeners.forEach((l) => l());
  });

export function useFaceMode(): FaceMode {
  return useSyncExternalStore(
    (l) => {
      listeners.add(l);
      return () => listeners.delete(l);
    },
    getFaceMode,
    () => DEFAULT_FACE,
  );
}
