/**
 * Press and hold a card to read it (owner, 2026-12-22 and 30): its details open under the finger, or an
 * Apple Pencil, and stay when it lifts, so that they can be scrolled. A mouse has the hover preview
 * instead. It listens to the whole page, so it works wherever a card is drawn: `.bc[data-handle]`, or
 * `data-hold` on what only stands for one (a pile, a line in the Trash viewer, a Life card being looked
 * at).
 *
 * What may be seen is not decided here: `showCard` takes the card from the view the board is drawn from,
 * as the hover preview does. A keyboard has I for the same card.
 */
import { useEffect, useRef } from 'react';
import { dragDist, dragged, inTime, LONG_PRESS } from '../game/press.ts';
import type { G } from '../game/ui.ts';

/** A click may come this long after the lift. */
const CLICK_MS = 500;

export function MatHold({ g }: { g: G }) {
  const show = useRef(g.showCard);
  useEffect(() => {
    show.current = g.showCard;
  });
  useEffect(() => {
    let timer: ReturnType<typeof setTimeout> | undefined;
    let press: { id: number; x: number; y: number; t: number } | null = null;
    /** The finger or pen that has held a card, until it lifts: it does nothing else. */
    let spent: number | null = null;
    /** What it is: a finger, or the side of the hand, comes down while a pen is still held. */
    let spentBy = '';
    let swallow: ReturnType<typeof setTimeout> | undefined;
    /** The mat has gone (the window is too small now): only a finger still down is seen to its end. */
    let gone = false;
    const end = () => {
      clearTimeout(timer);
      press = null;
    };
    const noSwallow = () => {
      clearTimeout(swallow);
      swallow = undefined;
      stopIfDone();
    };
    /** Its element has left the page, and took the end of the touch with it. */
    const lost = () => {
      end();
      spent = null;
      stopIfDone();
    };
    const down = (e: PointerEvent) => {
      // The click of the last lift has come by now, or never will.
      noSwallow();
      if (gone) {
        // The held finger has lifted, and its end never came: nothing is left to wait for.
        if (e.isPrimary) spent = null;
        stopIfDone();
        return;
      }
      if (e.pointerType === 'mouse') return;
      end();
      if (!e.isPrimary || (spent !== null && e.pointerType !== spentBy)) return;
      spent = null;
      const t = e.target as Element;
      const el = t.closest<HTMLElement>('.bc[data-handle], [data-hold]');
      const id = el?.dataset.hold ?? el?.dataset.handle;
      if (!id) return;
      press = { id: e.pointerId, x: e.clientX, y: e.clientY, t: e.timeStamp };
      t.addEventListener('touchend', lost, { once: true });
      t.addEventListener('touchcancel', lost, { once: true });
      timer = setTimeout(() => {
        if (!show.current(id)) return;
        spent = e.pointerId;
        spentBy = e.pointerType;
      }, LONG_PRESS);
    };
    const move = (e: PointerEvent) => {
      if (e.pointerId === spent) {
        if (!press || !dragged(e, press)) return e.stopPropagation();
        // The page was busy: this was a drag before the timer rang.
        spent = null;
        end();
        show.current(null);
      } else if (
        press?.id === e.pointerId &&
        // Past this it is a drag or a scroll.
        Math.hypot(e.clientX - press.x, e.clientY - press.y) >= dragDist(e.pointerType)
      )
        end();
    };
    const up = (e: PointerEvent) => {
      // (The page was busy: it was a tap before the timer rang.)
      const tap = e.pointerId === press?.id && inTime(e, press.t);
      if (e.pointerId === press?.id) end();
      if (e.pointerId !== spent) return;
      spent = null;
      if (e.type === 'pointerup' && !tap) swallow = setTimeout(noSwallow, CLICK_MS);
      else stopIfDone();
    };
    const click = (e: Event) => {
      if (swallow === undefined) return;
      noSwallow();
      e.stopPropagation();
      e.preventDefault();
    };
    /** The browser presses where the finger was just before it clicks there, which moves the focus. */
    const mouse = (e: Event) => {
      if (swallow === undefined) return;
      e.stopPropagation();
      e.preventDefault();
    };
    /** No scroll or pinch from the held finger, though a list under it scrolls. */
    const still = (e: TouchEvent) => {
      if (spent !== null && e.cancelable) e.preventDefault();
    };
    const mine = (e: Event) => {
      if (press || spent !== null) e.preventDefault();
    };
    const all: [EventTarget, string, (e: never) => void, AddEventListenerOptions?][] = [
      [window, 'pointerdown', down, { capture: true }],
      [window, 'pointermove', move, { capture: true }],
      [window, 'pointerup', up, { capture: true }],
      [window, 'pointercancel', up, { capture: true }],
      [window, 'mousedown', mouse, { capture: true }],
      [window, 'click', click, { capture: true }],
      [document, 'touchmove', still, { passive: false }],
      [document, 'contextmenu', mine],
      [document, 'selectstart', mine],
      [document, 'visibilitychange', end],
      [window, 'blur', end],
      [window, 'resize', end],
    ];
    for (const [on, type, f, o] of all) on.addEventListener(type, f as EventListener, o);
    const stopIfDone = () => {
      if (!gone || spent !== null || swallow !== undefined) return;
      for (const [on, type, f, o] of all) on.removeEventListener(type, f as EventListener, o);
    };
    return () => {
      gone = true;
      end();
      stopIfDone();
    };
  }, []);

  return null;
}
