import { useSyncExternalStore } from 'react';

/**
 * Card backs, and the DON!! card's front. By default the board shows the official One Piece Card
 * Game images: the deck card back, the DON!! card back and the DON!! card front, three small images shipped with the app in `public/card-backs/`
 * (owner, 2026-11-30: the one exception to "no Bandai art in the repo"; DECISIONS). They are
 * preloaded at start, so the first board never shows a blank back.
 *
 * In Settings a player can put an image of their own in place of either. That image is stored in
 * this browser only (localStorage, as a small data URL) and never leaves it.
 *
 * The board reads them through CSS custom properties on the root element (`--back-card`,
 * `--back-don`, `--back-don-front`) and the classes `has-back-card` / `has-back-don` /
 * `has-back-don-front` (play.css), so no component needs
 * to know.
 */
export type BackKind = 'card' | 'don' | 'don-front';
export const BACK_KINDS: { v: BackKind; label: string; where: string }[] = [
  { v: 'card', label: 'Card back', where: 'decks, Life cards and the opponent’s hand' },
  { v: 'don', label: 'DON!! card back', where: 'the DON!! decks' },
  { v: 'don-front', label: 'DON!! card front', where: 'the DON!! cards in the cost areas' },
];
export const BACKS_KEY = 'optcg.cardBacks.v1';
/** The backs shipped with the app (301 x 421 WebP, from the official rule manual). */
export const DEFAULT_BACKS: Record<BackKind, string> = {
  card: `${import.meta.env.BASE_URL}card-backs/card.webp`,
  don: `${import.meta.env.BASE_URL}card-backs/don.webp`,
  'don-front': `${import.meta.env.BASE_URL}card-backs/don-front.webp`,
};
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

/** Put the current backs on the root element for the stylesheet, and preload the shipped ones. */
export function applyCardBacks() {
  if (typeof document === 'undefined') return;
  const root = document.documentElement;
  const b = getCardBacks();
  for (const k of BACK_KINDS) {
    const own = b[k.v];
    const url = own ?? DEFAULT_BACKS[k.v];
    root.classList.add(`has-back-${k.v}`);
    root.style.setProperty(`--back-${k.v}`, `url("${url}")`);
    const id = `preload-back-${k.v}`;
    if (!own && !document.getElementById(id)) {
      const link = document.createElement('link');
      link.id = id;
      link.rel = 'preload';
      link.as = 'image';
      link.href = url;
      document.head.append(link);
    }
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
