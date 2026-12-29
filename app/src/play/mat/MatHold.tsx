/**
 * Press and hold a card to see it full size (owner, 2026-12-22): the scan and its words over the
 * dimmed mat for as long as the finger, or an Apple Pencil, is down. A mouse has the hover preview
 * instead. It listens to the whole page, so it works wherever a card is drawn: `.bc[data-handle]`, or
 * `data-hold` on what only stands for one (a pile, a line in the Trash viewer, a Life card being looked
 * at).
 *
 * What may be seen is not decided here: the card comes from the view the board is drawn from, as the
 * hover preview's does. A keyboard has I for the same card, so nothing here is read out.
 */
import { useEffect, useRef, useState } from 'react';
import { RATIO, type Rect } from '../board/layout.ts';
import { DockBody } from '../game/Dock.tsx';
import { cardMoves } from '../game/moves.ts';
import { dragDist, dragged, inTime, LONG_PRESS } from '../game/press.ts';
import type { G } from '../game/ui.ts';
import './mat-hold.css';

/** A click may come this long after the lift. */
const CLICK_MS = 500;

const PAD = 16;
const GAP = 20;
/** The scans are this wide. */
const SCAN_W = 600;
const WORDS = { min: 330, max: 440 };

/**
 * The scan as large as fits, with room for the words beside it; in the middle. On a phone, and in any
 * window too narrow for both, the words are under it.
 */
export function holdPlace(hold: Rect): Rect & { art: number; under: boolean } {
  const across = hold.w - 2 * PAD - GAP;
  const beside = Math.floor(Math.min((hold.h - 2 * PAD) / RATIO, across - WORDS.min, SCAN_W));
  if (beside < 260 && hold.h > hold.w) {
    const art = Math.floor(Math.min(hold.w - 2 * PAD, (hold.h * 0.62 - PAD) / RATIO, 340));
    const w = Math.min(hold.w, 420);
    return { x: hold.x + (hold.w - w) / 2, y: hold.y, w, h: hold.h, art, under: true };
  }
  const w = 2 * PAD + GAP + beside + Math.min(WORDS.max, across - beside);
  const h = 2 * PAD + Math.round(beside * RATIO);
  return {
    x: hold.x + (hold.w - w) / 2,
    y: hold.y + (hold.h - h) / 2,
    w,
    h,
    art: beside,
    under: false,
  };
}

/** The card as this player may see it now, or null. `life`: the one a damage decision is about. */
export function seen(g: G, id: string): ReturnType<G['cardOf']> {
  // (Another seat has other handles, so its cards are lost anyway; this is for the same one.)
  if (g.ctl.curtainFor) return null;
  if (id !== 'life') {
    const c = g.cardOf(id);
    return c?.card ? c : null;
  }
  const card = g.cards.get(g.ctl.pendingLifeCard() ?? '');
  if (!card) return null;
  const { cost: playCost, counter, power } = card;
  return { card, counter, playCost, power, owner: g.me, zone: 'life' };
}
const placeOf = (c: NonNullable<ReturnType<typeof seen>>) => `${c.owner} ${c.zone} ${c.card!.id}`;

const NO_MOVES = { onTarget: () => {}, onCount: () => {}, onPick: () => {} };

export function MatHold({ g }: { g: G }) {
  const [held, setHeld] = useState<{ id: string; place: string } | null>(null);
  const now = held && seen(g, held.id);
  // Turned face down, or gone from its place while the game went on: it closes, for good.
  if (held && (!now || placeOf(now) !== held.place)) setHeld(null);

  const open = useRef<(id: string) => boolean>(() => false);
  useEffect(() => {
    open.current = (id) => {
      const c = seen(g, id);
      if (c) setHeld({ id, place: placeOf(c) });
      return !!c;
    };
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
      setHeld(null);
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
        if (!open.current(id)) return;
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

  if (!held || !now) return null;
  const { x, y, w, h, art, under } = holdPlace(g.L.mat!.hold);
  return (
    <>
      <div className="mat-hold-dim" aria-hidden="true" />
      <div
        className={`mat-hold${under ? ' under' : ''}`}
        aria-hidden="true"
        style={{
          left: x,
          top: y,
          width: w,
          height: h,
          ...(under
            ? { paddingTop: PAD + Math.round(art * RATIO) + 12 }
            : { paddingLeft: PAD + art + GAP }),
          ['--hold-pad' as string]: `${PAD}px`,
        }}
      >
        <DockBody
          g={held.id === 'life' ? { ...g, cardOf: () => now } : g}
          handle={held.id}
          pinned={false}
          held
          moves={cardMoves(g, held.id, NO_MOVES)}
          artW={art}
        />
      </div>
    </>
  );
}
