/** What playmat mode reads from the window: the screen's insets, and how the player is playing. */
import { useCallback, useEffect, useRef, useState, type RefObject } from 'react';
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
 * `keys`: the keyboard is what the player used last, so what it focuses must be seen. `touch`: the
 * pointer on the screen is a finger, which has no hover. Followed while the mat is on.
 */
export function useInputKind(on: boolean): { keys: boolean; touch: RefObject<boolean> } {
  const [keys, setKeys] = useState(false);
  const touch = useRef(false);
  useEffect(() => {
    if (!on) return;
    const key = (e: KeyboardEvent) => {
      if (!['Shift', 'Control', 'Alt', 'Meta'].includes(e.key)) setKeys(true);
    };
    const over = (e: PointerEvent) => {
      touch.current = e.pointerType === 'touch';
    };
    const down = (e: PointerEvent) => {
      over(e);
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
