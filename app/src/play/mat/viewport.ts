/** What playmat mode reads from the window: the screen's insets, and how the player is playing. */
import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  useSyncExternalStore,
  type RefObject,
} from 'react';
import type { Safe } from '../board/matLayout.ts';
import { MOVED } from '../game/beside.ts';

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

const sameBox = (a: DOMRect | null, b: DOMRect | null) =>
  a === b ||
  (!!a && !!b && a.x === b.x && a.y === b.y && a.width === b.width && a.height === b.height);

/**
 * Where the card `handle` and the floating prompt are, for the preview that keeps clear of both. Read
 * once they are drawn, not while they are: the prompt may be leaving, or the board turning. Again when
 * the prompt takes its place (beside.ts) or changes its size.
 */
export function usePreviewClears(
  board: HTMLElement | null,
  handle: string | null,
): { card: DOMRect | null; prompt: DOMRect | null } {
  const [at, setAt] = useState<{ card: DOMRect | null; prompt: DOMRect | null }>({
    card: null,
    prompt: null,
  });
  useLayoutEffect(() => {
    if (!board || handle === null) return;
    const prompt = document.querySelector('#decision.floating');
    const read = () => {
      const now = {
        card: document.querySelector(`[data-handle="${handle}"]`)?.getBoundingClientRect() ?? null,
        prompt: prompt?.getBoundingClientRect() ?? null,
      };
      setAt((old) => (sameBox(old.card, now.card) && sameBox(old.prompt, now.prompt) ? old : now));
    };
    read();
    board.addEventListener(MOVED, read);
    const size = new ResizeObserver(read);
    // (MOVED is sent as the prompt's new place is worked out: it is not there yet.)
    const place = new MutationObserver(read);
    if (prompt) {
      size.observe(prompt);
      place.observe(prompt, { attributeFilter: ['style'] });
    }
    return () => {
      board.removeEventListener(MOVED, read);
      size.disconnect();
      place.disconnect();
    };
  });
  return at;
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
