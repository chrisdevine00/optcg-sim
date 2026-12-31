/** What playmat mode reads from the window: the screen's insets, and how the player is playing. */
import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
  type RefObject,
} from 'react';
import type { Rect } from '../board/layout.ts';
import type { Safe } from '../board/matLayout.ts';

const NONE: Safe = { top: 0, right: 0, bottom: 0, left: 0 };
const same = (a: Safe, b: Safe) =>
  a.top === b.top && a.right === b.right && a.bottom === b.bottom && a.left === b.left;

/** The insets as the page has them now, from a hidden element padded by them. */
function readInsets(): Safe {
  const el = document.createElement('div');
  el.style.cssText =
    'position:fixed;visibility:hidden;pointer-events:none;' +
    'padding:env(safe-area-inset-top,0px) env(safe-area-inset-right,0px) ' +
    'env(safe-area-inset-bottom,0px) env(safe-area-inset-left,0px)';
  document.body.append(el);
  const s = getComputedStyle(el);
  const px = (v: string) => Math.ceil(parseFloat(v) || 0);
  const out = {
    top: px(s.paddingTop),
    right: px(s.paddingRight),
    bottom: px(s.paddingBottom),
    left: px(s.paddingLeft),
  };
  el.remove();
  return out;
}

/**
 * The screen's insets for a window of this size. They are real only while the page covers the whole
 * screen (`viewport-fit=cover`), which is only while the mat is on, so they are read then and kept
 * for that size: a mat that its insets make too small stays off instead of flipping on and off.
 */
export function useSafeInsets(w: number, h: number): { safe: Safe; store: (s: Safe) => void } {
  const key = `${w}x${h}`;
  const [at, setAt] = useState({ key, safe: NONE });
  const store = useCallback(
    (safe: Safe) => setAt((old) => (old.key === key && same(old.safe, safe) ? old : { key, safe })),
    [key],
  );
  return { safe: at.key === key ? at.safe : NONE, store };
}

/** Safari's ✕ in full screen on an iPad: how far it reaches from the top left, in the screen's points. */
const CLOSE = 80;
const onFullscreen = (f: () => void) => {
  document.addEventListener('fullscreenchange', f);
  return () => document.removeEventListener('fullscreenchange', f);
};
/** That, in the page's pixels (a page laid out wider than the screen is drawn smaller); 0 when not there. */
export function useCloseCorner(w: number, h: number): number {
  const full = useSyncExternalStore(onFullscreen, () => !!document.fullscreenElement);
  if (!full || !navigator.maxTouchPoints || !/iPad|Macintosh/.test(navigator.userAgent)) return 0;
  const { width, height } = window.screen;
  return Math.ceil((CLOSE * w) / (h > w ? Math.min(width, height) : Math.max(width, height)));
}

/** Reads the insets while the mat is on. */
export function useInsetProbe(on: boolean, store: (s: Safe) => void) {
  useEffect(() => {
    if (!on) return;
    const read = () => store(readInsets());
    // Safari applies a changed viewport a moment later, without an event of its own.
    const soon = [0, 120, 500].map((ms) => setTimeout(read, ms));
    return () => soon.forEach(clearTimeout);
  }, [on, store]);
}

/**
 * Where the card `handle` lies on the mat, for the preview that keeps clear of it. Its place comes from
 * the card's own style (MatCard.tsx), not from where it is drawn: a card is on the move while the board
 * shakes from a hit or a hand makes room, and in Safari it has moved again by the next look, also within
 * one step of the page. Following it there drew the game again and again until React gave the mat up.
 */
export function useCardPlace(board: HTMLElement | null, handle: string | null): Rect | null {
  const watch = useCallback(
    (changed: () => void) => {
      if (!board || handle === null) return () => undefined;
      const seen = new MutationObserver(changed);
      seen.observe(board, { subtree: true, childList: true, attributeFilter: ['style'] });
      return () => seen.disconnect();
    },
    [board, handle],
  );
  const at = useSyncExternalStore(watch, () => {
    if (!board || handle === null) return '';
    const el = board.querySelector<HTMLElement>(`.mc[data-handle="${CSS.escape(handle)}"]`);
    return el ? [el.style.width, el.style.height, el.style.transform].join('|') : '';
  });
  return useMemo(() => {
    if (at === '') return null;
    const [width, height, transform] = at.split('|');
    const w = parseFloat(width!);
    const h = parseFloat(height!);
    const middle = new DOMMatrixReadOnly(transform);
    return { x: middle.e - w / 2, y: middle.f - h / 2, w, h };
  }, [at]);
}

/**
 * `keys`: the keyboard is what the player used last, so what it focuses must be seen. `touch`: the
 * pointer is a finger, or a pen on the glass, which does not hover. Followed while the mat is on.
 */
export function useInputKind(on: boolean): { keys: boolean; touch: RefObject<boolean> } {
  const [keys, setKeys] = useState(false);
  const touch = useRef(false);
  useEffect(() => {
    if (!on) return;
    const key = (e: KeyboardEvent) => {
      if (!['Shift', 'Control', 'Alt', 'Meta'].includes(e.key)) setKeys(true);
    };
    const follow = (e: PointerEvent) => {
      touch.current = e.pointerType === 'touch' || (e.pointerType === 'pen' && e.buttons !== 0);
    };
    const over = (e: PointerEvent) => {
      // (Chromium says a mouse came over what is drawn under a pen that is down.)
      if (e.pointerType !== 'mouse' || e.buttons === 0) follow(e);
    };
    const down = (e: PointerEvent) => {
      follow(e);
      // A press inside the panel the keyboard opened must land on it.
      if (!(e.target as Element | null)?.closest?.('.mat-rail')) setKeys(false);
    };
    window.addEventListener('keydown', key, true);
    window.addEventListener('pointerover', over, true);
    window.addEventListener('pointerdown', down, true);
    return () => {
      window.removeEventListener('keydown', key, true);
      window.removeEventListener('pointerover', over, true);
      window.removeEventListener('pointerdown', down, true);
    };
  }, [on]);
  return { keys, touch };
}
