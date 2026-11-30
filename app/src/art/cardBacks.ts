import { useSyncExternalStore } from 'react';

/**
 * "Card backs" (owner, 2026-11-30): the player's own images for the back of a deck card and of a
 * DON!! card, picked from their device in Settings. They are stored in this browser only
 * (localStorage, as small data URLs) and never leave it: no card back is shipped with the app or
 * committed to the repo (PROMPT.md: no Bandai art in the repo). With none picked, the board draws
 * its own geometric back.
 *
 * The board reads them through two CSS custom properties on the root element (`--back-card`,
 * `--back-don`) and the classes `has-back-card` / `has-back-don` (play.css), so no component needs
 * to know.
 */
export type BackKind = 'card' | 'don';
export const BACK_KINDS: { v: BackKind; label: string; where: string }[] = [
  { v: 'card', label: 'Card back', where: 'decks, Life cards and the opponent’s hand' },
  { v: 'don', label: 'DON!! card back', where: 'the DON!! decks' },
];
export const BACKS_KEY = 'optcg.cardBacks.v1';
/** Stored at most this big: six times a card's 63 x 88 proportions. */
const MAX_W = 378;
const MAX_H = 528;

export type Backs = Partial<Record<BackKind, string>>;

const isImage = (v: unknown): v is string => typeof v === 'string' && v.startsWith('data:image/');

function read(): Backs {
  try {
    const raw = JSON.parse(window.localStorage.getItem(BACKS_KEY) ?? '{}') as Record<
      string,
      unknown
    >;
    const out: Backs = {};
    for (const k of BACK_KINDS) if (isImage(raw?.[k.v])) out[k.v] = raw[k.v] as string;
    return out;
  } catch {
    return {};
  }
}

let backs: Backs | null = null;
const listeners = new Set<() => void>();

export function getCardBacks(): Backs {
  if (backs === null) backs = typeof window === 'undefined' ? {} : read();
  return backs;
}

/** Put the current backs on the root element for the stylesheet. */
export function applyCardBacks() {
  if (typeof document === 'undefined') return;
  const root = document.documentElement;
  const b = getCardBacks();
  for (const k of BACK_KINDS) {
    const url = b[k.v];
    root.classList.toggle(`has-back-${k.v}`, !!url);
    if (url) root.style.setProperty(`--back-${k.v}`, `url("${url}")`);
    else root.style.removeProperty(`--back-${k.v}`);
  }
}

function store(next: Backs): boolean {
  backs = next;
  let kept = true;
  try {
    if (Object.keys(next).length) window.localStorage.setItem(BACKS_KEY, JSON.stringify(next));
    else window.localStorage.removeItem(BACKS_KEY);
  } catch {
    kept = false; // Storage blocked or full: the choice lasts for this page only.
  }
  applyCardBacks();
  listeners.forEach((l) => l());
  return kept;
}

export function clearCardBack(kind: BackKind) {
  const next: Backs = {};
  for (const [k, v] of Object.entries(getCardBacks())) if (k !== kind) next[k as BackKind] = v;
  store(next);
}

/** Store a data URL as-is (tests, and the result of `fileToBack`). False if it could not be kept. */
export function setCardBack(kind: BackKind, dataUrl: string): boolean {
  if (!isImage(dataUrl)) return false;
  return store({ ...getCardBacks(), [kind]: dataUrl });
}

/** Read an image file, scale it down to card size, and return it as a data URL. */
export async function fileToBack(file: Blob): Promise<string> {
  const bitmap = await createImageBitmap(file);
  const k = Math.min(1, MAX_W / bitmap.width, MAX_H / bitmap.height);
  const canvas = document.createElement('canvas');
  canvas.width = Math.max(1, Math.round(bitmap.width * k));
  canvas.height = Math.max(1, Math.round(bitmap.height * k));
  canvas.getContext('2d')!.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  bitmap.close();
  const webp = canvas.toDataURL('image/webp', 0.9);
  return webp.startsWith('data:image/webp') ? webp : canvas.toDataURL('image/png');
}

if (typeof window !== 'undefined')
  window.addEventListener('storage', (e) => {
    if (e.key !== BACKS_KEY) return;
    backs = read();
    applyCardBacks();
    listeners.forEach((l) => l());
  });

export function useCardBacks(): Backs {
  return useSyncExternalStore(
    (l) => {
      listeners.add(l);
      return () => listeners.delete(l);
    },
    getCardBacks,
    () => ({}) as Backs,
  );
}
