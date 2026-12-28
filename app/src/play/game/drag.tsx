/**
 * Drag and drop on the board (board.md §4.3, M11; reworked 2026-12-07 for feel and touch): an
 * accelerator over click and keyboard, never a different rule. A drag starts after 6 px of
 * movement (8 px by finger) on a card or DON!! that has a legal move; only the allowed spots
 * light, each with a label; a drop on one runs the same code path as the click flow (a play goes
 * through the waste check, an attack still stops at the confirm step); a drop anywhere else, or
 * Escape, sends the card home. The caller decides what is legal: this file knows nothing about
 * rules.
 *
 * Feel (owner, 2026-12-07): the card follows the pointer exactly, once per frame; it leans into
 * the motion and settles when the pointer stops; a target pulls it in when it comes close, and an
 * area snaps it to the place the card will really go; a drop flies it there and hands over to the
 * real card; a drop off any target springs it home with a shake and "Not there". By finger the
 * card rides above the fingertip so it stays in view. The numbers are in `motion.ts`.
 *
 * Motion settings: reduced motion moves the card with no lift, lean, pull or flight; Effects
 * "Calm" keeps the snap and the flight but drops the lean and every overshoot.
 *
 * The ghost and the aiming line are drawn imperatively (they move every frame); the spots are
 * React state, which changes only when the pointer enters or leaves one.
 */
import { useEffect, useRef, useState, type ReactNode } from 'react';
import { getFx, motionReduced } from '../../art/effects.ts';
import { arrowPath, edgeOf } from '../board/AttackArrow.tsx';
import type { Rect } from '../board/layout.ts';
import { dragDist, dragged, inTime } from './press.ts';
import {
  bouncy,
  critical,
  Follow,
  magnet,
  settled,
  shake,
  smoothRate,
  step,
  leanFor,
  tiltFor,
  type Spring,
} from './motion.ts';

export interface DropSpot {
  key: string;
  rect: Rect;
  label: string;
  sub?: string;
  tone: 'play' | 'attack' | 'don';
  /** The spot is a card (its ring hugs the card; the label hangs below it). */
  handle?: string;
  /**
   * Where the card goes on a drop, for an area spot: the free Character slot, the trash pile, the
   * hand. While the pointer is over the spot the card snaps here, at this size, and a drop lands it
   * here. Without it the card follows the pointer inside the area.
   */
  land?: Rect;
  /**
   * 'card': the drop makes a card appear at `land` (a play); the dragged card stays there until it
   * has, so the two never show at once. Otherwise the dragged card fades where it landed.
   */
  into?: 'card';
  drop: () => void;
}

export interface DragSource {
  kind: 'play' | 'attack' | 'don';
  /** How many DON!! are carried, when more than one (the ghost says so). */
  count?: number;
  /**
   * Called when the card springs home off every target, to say why (slice 6). A card with nowhere
   * to go (no spots) can still be picked up when this is given; without it "Not there" is shown.
   */
  onRefused?: () => void;
  /** An attack: whose. */
  from?: string;
  /** The element that is picked up (a card) or aimed from (an attacker); null for a DON!! token. */
  el: HTMLElement | null;
  spots: DropSpot[];
}

/** By finger, the card rides this far above the fingertip (its bottom edge), so it stays in view. */
const TOUCH_GAP = 14;
/** How near a miss still lands: a pointer, and a finger. */
const CATCH = 8;
const CATCH_TOUCH = 24;
/** The pull of a target starts this far from its edge. */
const MAGNET = 36;
/** A card's lift while dragged, and while held over a card it will land on. */
/** How much a carried card grows: more with Effects Full, where it also leans in 3D. */
const LIFT = 1.06;
/** How much a carried card grows with Effects Full (follow-up slice C: 1.18, was 1.1). */
const LIFT_FULL = 1.18;
/** The mat's cards are smaller, and by finger the card must be read above the hand that holds it. */
const MAT_LIFT = 1.2;
const MAT_LIFT_TOUCH = 1.35;
const ON_CARD = 1.02;
/** How long the card waits for the real one to appear where it landed. */
const HANDOFF_MS = 300;

type Mode = 'reduced' | 'calm' | 'full';
const modeNow = (): Mode => (motionReduced() ? 'reduced' : getFx() === 'calm' ? 'calm' : 'full');

interface Pt {
  x: number;
  y: number;
}

interface Live {
  src: DragSource;
  x0: number;
  y0: number;
  /** When the finger came down (the event's own time: a busy page hears of it late). */
  t0: number;
  pointerId: number;
  touch: boolean;
  started: boolean;
  /** A finger held still past the long press: this press is not a drag. */
  dead: boolean;
  phase: 'drag' | 'land' | 'home';
  phaseAt: number;
  /** The drop was refused (off every target): the card shakes on its way home. */
  refused: boolean;
  mode: Mode;
  /** On the playmat. */
  mat: boolean;
  /** The board's rect when the drag started (it does not move during a drag). */
  o: DOMRect;
  p: Pt;
  ghost: HTMLElement | null;
  aim: SVGPathElement | null;
  finger: HTMLElement | null;
  home: Rect;
  over: number;
  /** The snap target the ghost was last aimed at, as a key: a change of it is a jump. */
  snapKey: string;
  pos: Follow;
  scale: Spring;
  tilt: Spring;
  /** The 3D lean (Effects Full only): degrees about the horizontal and the vertical axis. */
  rx: Spring;
  ry: Spring;
  vy: number;
  lastPy: number;
  vx: number;
  lastPx: number;
  lastT: number;
}

const centre = (r: Rect): Pt => ({ x: r.x + r.w / 2, y: r.y + r.h / 2 });

export function useBoardDrag(
  /** The board element (held in state, so a remounted board is bound again). */
  board: HTMLElement | null,
  /** What a press on `target` may drag, from the current legal actions; null for nothing. */
  sourceOf: (target: HTMLElement, at: { x: number; y: number }) => DragSource | null,
  enabled: boolean,
  /**
   * Changes whenever what a drag was started against may no longer hold (a new decision, the hand
   * hidden): a drag in progress is cancelled, so a drop never acts on a state that has moved on.
   */
  cancelKey: string,
): {
  overlay: ReactNode;
  dragging: boolean;
  kind: DragSource['kind'] | null;
  from: string | null;
  /** The key of the spot it is held over. */
  over: string | null;
} {
  const [view, setView] = useState<{
    spots: DropSpot[];
    over: number;
    src: DragSource;
  } | null>(null);
  const layer = useRef<HTMLDivElement>(null);
  const notes = useRef<HTMLDivElement>(null);
  const live = useRef<Live | null>(null);
  const sourceRef = useRef(sourceOf);
  useEffect(() => {
    sourceRef.current = sourceOf;
  });

  const cancelRef = useRef<(() => void) | null>(null);
  useEffect(() => {
    cancelRef.current?.();
  }, [cancelKey]);

  useEffect(() => {
    if (!board || !enabled) return;
    let alive = true;
    let raf = 0;
    // Escape ended a drag while the button was still down: the click of its release is swallowed.
    let swallowRelease = false;
    let stopHandoff: (() => void) | null = null;
    const local = (e: PointerEvent, o: DOMRect = board.getBoundingClientRect()): Pt => ({
      x: e.clientX - o.x,
      y: e.clientY - o.y,
    });
    const targetEl = (s: DropSpot) =>
      s.handle ? board.querySelector<HTMLElement>(`[data-handle="${s.handle}"]`) : null;
    const mark = (d: Live, on: boolean) => {
      if (on) board.dataset.dragging = d.src.kind;
      else delete board.dataset.dragging;
      if (d.src.el) {
        if (on) d.src.el.dataset.drag = d.src.kind === 'attack' ? 'aim' : 'src';
        else {
          delete d.src.el.dataset.drag;
          d.src.el.style.removeProperty('--aim-x');
          d.src.el.style.removeProperty('--aim-y');
        }
      }
      // The DON!! that are carried are no longer in their pile.
      if (d.mat && d.src.kind === 'don') {
        const pile = [...board.querySelectorAll('[data-zid="costArea"] .tok:not(.r)')];
        pile.forEach((t, i) =>
          t.classList.toggle('taken', on && i >= pile.length - (d.src.count ?? 1)),
        );
      }
      d.src.spots.forEach((s, i) => {
        const el = targetEl(s);
        if (!el) return;
        if (on) el.dataset.drag = i === d.over ? 'over' : 'target';
        else delete el.dataset.drag;
      });
    };
    /** The spots go and the board is itself again; the ghost may still be landing. */
    const unmark = (d: Live) => {
      mark(d, false);
      delete board.dataset.nodrop;
      setView(null);
    };
    const end = (d: Live) => {
      // Only once, and never for a drag that is no longer the live one.
      if (live.current !== d) return;
      cancelAnimationFrame(raf);
      raf = 0;
      stopHandoff?.();
      stopHandoff = null;
      unmark(d);
      layer.current?.replaceChildren();
      live.current = null;
    };

    // ---- Where the card should be, and how it should look ----
    /** The translate that puts the ghost's centre on `p`. */
    const toward = (d: Live, p: Pt): Pt => {
      const c = centre(d.home);
      return { x: p.x - c.x, y: p.y - c.y };
    };
    /** Where the ghost's centre is, before any snap or pull: under the pointer, or above the finger. */
    const carried = (d: Live): Pt => {
      if (d.touch) {
        const k = d.mat ? scaleOf(d, 'drag', true) : 1;
        return { x: d.p.x, y: d.p.y - (d.home.h * k) / 2 - TOUCH_GAP };
      }
      const c = centre(d.home);
      return { x: c.x + d.p.x - d.x0, y: c.y + d.p.y - d.y0 };
    };
    /** The point a drop is judged at: the pointer, or by finger the card the player sees. */
    const aimPoint = (d: Live): Pt => (d.touch && d.ghost ? carried(d) : d.p);
    const snapOf = (d: Live): Rect | null => {
      const s = d.over >= 0 ? d.src.spots[d.over]! : null;
      if (!s) return null;
      return s.land ?? (s.handle ? s.rect : null);
    };
    const scaleOf = (d: Live, phase: Live['phase'], free = false): number => {
      if (phase === 'home') return 1;
      const s = !free && d.over >= 0 ? d.src.spots[d.over]! : null;
      if (s?.land && d.home.w > 0)
        return Math.max(0.5, Math.min(1.6, s.land.w / d.home.w)) * (phase === 'land' ? 1 : 1.02);
      if (s?.handle) return phase === 'land' ? 0.6 : ON_CARD;
      if (d.mat && d.mode !== 'reduced') return d.touch ? MAT_LIFT_TOUCH : MAT_LIFT;
      return d.mode === 'reduced' ? 1 : d.mode === 'full' ? LIFT_FULL : LIFT;
    };
    const hit = (d: Live, p: Pt) => {
      const m = d.touch ? CATCH_TOUCH : CATCH;
      const within = (s: DropSpot, by: number) =>
        p.x >= s.rect.x - by &&
        p.x <= s.rect.x + s.rect.w + by &&
        p.y >= s.rect.y - by &&
        p.y <= s.rect.y + s.rect.h + by;
      const inside = d.src.spots.findIndex((s) => within(s, 0));
      if (inside >= 0) return inside;
      let best = -1;
      let bestD = Infinity;
      d.src.spots.forEach((s, i) => {
        if (!within(s, m)) return;
        const c = centre(s.rect);
        const dist = Math.hypot(p.x - c.x, p.y - c.y);
        if (dist < bestD) {
          bestD = dist;
          best = i;
        }
      });
      return best;
    };
    /** Aim the ghost for the pointer's place now; a change of snap is a smoothed jump. */
    const aimGhost = (d: Live) => {
      const snap = snapOf(d);
      const key = snap ? `${snap.x},${snap.y},${snap.w}` : '';
      let to: Pt;
      if (snap) to = toward(d, centre(snap));
      else {
        const c = carried(d);
        // A spot that is near pulls the card toward it (none with reduced motion).
        let pull = { x: 0, y: 0 };
        if (d.mode !== 'reduced')
          for (const s of d.src.spots) {
            const m = magnet(c, s.rect, MAGNET);
            if (Math.abs(m.x) + Math.abs(m.y) > Math.abs(pull.x) + Math.abs(pull.y)) pull = m;
          }
        to = toward(d, { x: c.x + pull.x, y: c.y + pull.y });
      }
      d.pos.aim(to.x, to.y, key !== d.snapKey);
      d.snapKey = key;
      if (d.mode === 'reduced') d.pos.snap();
    };
    const drawAim = (d: Live) => {
      if (!d.aim) return;
      const f = centre(d.home);
      const spot = d.over >= 0 ? d.src.spots[d.over]! : null;
      // Locked on to a card, the point is on its edge; else it is under the finger.
      const t = spot ? edgeOf(spot.rect, f, 2) : d.p;
      d.aim.setAttribute('d', arrowPath(edgeOf(d.home, t), t, d.o.width < 600));
      const len = Math.hypot(t.x - f.x, t.y - f.y) || 1;
      d.src.el?.style.setProperty('--aim-x', ((t.x - f.x) / len).toFixed(3));
      d.src.el?.style.setProperty('--aim-y', ((t.y - f.y) / len).toFixed(3));
    };
    const paint = (d: Live, now: number) => {
      if (d.finger) {
        d.finger.style.transform = `translate(${d.p.x}px, ${d.p.y}px)`;
        d.finger.style.opacity = d.phase === 'drag' ? '' : '0';
      }
      if (!d.ghost) return;
      const wobble =
        d.phase === 'home' && d.refused && !d.mat && d.mode !== 'reduced'
          ? shake(now - d.phaseAt)
          : 0;
      // The 3D lean is written only while there is one: with Calm or reduced motion the card
      // stays flat, and a flat card needs no perspective.
      const deep = Math.abs(d.rx.x) > 0.05 || Math.abs(d.ry.x) > 0.05;
      d.ghost.style.transform =
        `translate(${d.pos.x + wobble}px, ${d.pos.y}px) ${deep ? 'perspective(900px) ' : ''}scale(${d.scale.x}) rotate(${d.tilt.x}deg)` +
        (deep ? ` rotateX(${d.rx.x}deg) rotateY(${d.ry.x}deg)` : '');
    };

    const syncArt = (d: Live) => {
      const from = d.src.el?.querySelector<HTMLElement>('.face');
      const to = d.ghost?.querySelector<HTMLElement>('.face');
      if (from && to && to.dataset.art !== from.dataset.art) to.dataset.art = from.dataset.art;
    };

    // ---- One frame ----
    const frame = (now: number) => {
      raf = 0;
      const d = live.current;
      if (!d || !alive) return;
      const dt = Math.min(0.05, Math.max(0, (now - d.lastT) / 1000));
      d.lastT = now;
      const full = d.mode === 'full';
      const target = scaleOf(d, d.phase);
      if (d.mode === 'reduced') {
        d.pos.snap();
        d.scale = { x: target, v: 0 };
        d.tilt = { x: 0, v: 0 };
        d.rx = { x: 0, v: 0 };
        d.ry = { x: 0, v: 0 };
      } else if (d.phase === 'drag') {
        // A card picked up while its scan was still loading shows the scan once it has.
        syncArt(d);
        d.vx = smoothRate(d.vx, d.p.x - d.lastPx, dt);
        d.lastPx = d.p.x;
        const lean = full && !snapOf(d) ? tiltFor(d.vx) : 0;
        d.pos.tick(dt, critical(900));
        d.scale = step(d.scale, target, dt, full ? bouncy(520, 0.55) : critical(520));
        d.tilt = step(d.tilt, lean, dt, critical(260));
        d.vy = smoothRate(d.vy, d.p.y - d.lastPy, dt);
        d.lastPy = d.p.y;
        // Over a spot it will land on, the card lies flat: it is about to be put down.
        const deep = full && !snapOf(d) ? leanFor(d.vx, d.vy) : { rx: 0, ry: 0 };
        d.rx = step(d.rx, deep.rx, dt, critical(220));
        d.ry = step(d.ry, deep.ry, dt, critical(220));
      } else {
        const p = d.phase === 'home' ? (full ? bouncy(420, 0.5) : critical(420)) : critical(700);
        d.pos.tick(dt, p);
        d.scale = step(d.scale, target, dt, critical(600));
        d.tilt = step(d.tilt, 0, dt, critical(400));
        d.rx = step(d.rx, 0, dt, critical(400));
        d.ry = step(d.ry, 0, dt, critical(400));
      }
      drawAim(d);
      paint(d, now);
      const at = now - d.phaseAt;
      const still = d.pos.still && settled(d.scale, target, 0.01) && settled(d.tilt, 0, 0.2);
      if (d.phase === 'land' && (still || at > 320 || d.mode === 'reduced')) return landed(d);
      if (
        d.phase === 'home' &&
        ((still && at > (d.refused ? 320 : 0)) || at > 700 || d.mode === 'reduced')
      )
        return end(d);
      raf = requestAnimationFrame(frame);
    };
    const run = () => {
      if (!raf) raf = requestAnimationFrame(frame);
    };

    // ---- Pick-up ----
    const start = (d: Live) => {
      d.started = true;
      d.mode = modeNow();
      d.mat = board.classList.contains('mat');
      mark(d, true);
      try {
        board.setPointerCapture(d.pointerId);
      } catch {
        // The pointer is already gone: the drag ends on its next event.
      }
      if (d.src.kind === 'attack' && d.src.el) {
        const r = d.src.el.getBoundingClientRect();
        d.home = { x: r.x - d.o.x, y: r.y - d.o.y, w: r.width, h: r.height };
        const NS = 'http://www.w3.org/2000/svg';
        const svg = document.createElementNS(NS, 'svg');
        svg.setAttribute('class', 'drag-aim');
        svg.setAttribute('width', String(d.o.width));
        svg.setAttribute('height', String(d.o.height));
        const line = document.createElementNS(NS, 'path');
        svg.append(line);
        layer.current?.append(svg);
        d.aim = line;
      } else if (d.src.kind === 'play' && d.src.el) {
        const r = d.src.el.getBoundingClientRect();
        d.home = { x: r.x - d.o.x, y: r.y - d.o.y, w: r.width, h: r.height };
        const ghost = d.src.el.cloneNode(true) as HTMLElement;
        ghost.removeAttribute('id');
        ghost.removeAttribute('data-handle');
        ghost.removeAttribute('data-zone');
        ghost.removeAttribute('data-item');
        ghost.removeAttribute('data-drag');
        ghost.tabIndex = -1;
        ghost.setAttribute('aria-hidden', 'true');
        ghost.className = `bc${d.mat ? ' mc' : ''} drag-ghost`;
        ghost
          .querySelectorAll('.tags, .sr-only, .bp, .glyph, .cchip, .mc-counter, .mc-step')
          .forEach((n) => n.remove());
        Object.assign(ghost.style, {
          left: `${d.home.x}px`,
          top: `${d.home.y}px`,
          width: `${d.home.w}px`,
          height: `${d.home.h}px`,
          margin: '0',
          transform: '',
        });
        layer.current?.append(ghost);
        d.ghost = ghost;
      } else {
        const tok = document.createElement('span');
        tok.className = 'tok drag-ghost';
        tok.textContent = '◆';
        if ((d.src.count ?? 1) > 1) tok.dataset.n = `×${d.src.count}`;
        // The size of a DON!! card in the cost area (card-sized on the playmat), else a token.
        const like = board
          .querySelector('[data-zid="costArea"] .tok:not(.r)')
          ?.getBoundingClientRect();
        const w = like?.width ?? 24;
        const h = like?.height ?? 34;
        d.home = { x: d.x0 - w / 2, y: d.y0 - h / 2, w, h };
        Object.assign(tok.style, {
          left: `${d.home.x}px`,
          top: `${d.home.y}px`,
          width: `${w}px`,
          height: `${h}px`,
        });
        layer.current?.append(tok);
        d.ghost = tok;
      }
      if (d.touch && d.ghost) {
        const f = document.createElement('span');
        f.className = 'drag-finger';
        layer.current?.append(f);
        d.finger = f;
      }
      aimGhost(d);
      // By finger the card rises from under the fingertip rather than jumping above it.
      if (d.touch && d.mode !== 'reduced') {
        const c = centre(d.home);
        const was = { x: c.x + d.p.x - d.x0, y: c.y + d.p.y - d.y0 };
        const now = carried(d);
        d.pos.nudge(was.x - now.x, was.y - now.y);
      }
      requestAnimationFrame(() => d.ghost?.classList.add('lifted'));
      setView({ spots: d.src.spots, over: -1, src: d.src });
      d.lastT = performance.now();
      run();
    };

    // ---- The end of a drag ----
    // The click that follows a drag's pointerup must not also act on the card under it.
    const swallowClick = () => {
      const swallow = (e: MouseEvent) => {
        e.stopPropagation();
        e.preventDefault();
      };
      window.addEventListener('click', swallow, { capture: true, once: true });
      setTimeout(() => window.removeEventListener('click', swallow, { capture: true }), 80);
    };
    const notThere = (p: Pt) => {
      const n = notes.current;
      if (!n) return;
      const el = document.createElement('span');
      el.className = 'drag-nope';
      el.textContent = 'Not there';
      el.style.left = `${p.x}px`;
      el.style.top = `${p.y}px`;
      n.append(el);
      setTimeout(() => el.remove(), 900);
    };
    const release = (d: Live, cancel: boolean, released: boolean) => {
      // A finger that moved makes no click when it lifts, so there is none to swallow (swallowing
      // anyway would eat the next tap).
      if (!d.touch) {
        if (released) swallowClick();
        else swallowRelease = true;
      }
      const spot = !cancel && d.over >= 0 ? d.src.spots[d.over]! : null;
      d.phaseAt = performance.now();
      if (spot) {
        d.phase = 'land';
        if (d.ghost) {
          const to = snapOf(d) ?? null;
          const c = to ? centre(to) : carried(d);
          const t = toward(d, c);
          d.pos.aim(t.x, t.y, true);
        } else return landed(d);
      } else {
        d.phase = 'home';
        d.refused = !cancel;
        if (d.refused && d.src.onRefused) d.src.onRefused();
        else if (d.refused && d.ghost && !d.mat) notThere(d.p);
        d.over = -1;
        d.pos.aim(0, 0, true);
        if (!d.ghost) return end(d);
      }
      unmark(d);
      run();
    };
    /** The card has reached its place: the move is made, and the card hands over to the real one. */
    const landed = (d: Live) => {
      cancelAnimationFrame(raf);
      raf = 0;
      const spot = d.over >= 0 ? d.src.spots[d.over] : undefined;
      unmark(d);
      if (!spot || !d.ghost) {
        end(d);
        spot?.drop();
        return;
      }
      const ghost = d.ghost;
      // (The mat's cards fly to their places by themselves: this one is there.)
      if (d.mat) board.dataset.dropped = String(performance.now());
      const fade = () => {
        ghost.style.transition = `opacity ${d.mode === 'reduced' ? 0 : 120}ms ease-out`;
        ghost.style.opacity = '0';
        setTimeout(() => end(d), d.mode === 'reduced' ? 0 : 140);
      };
      if (spot.into === 'card' && spot.land) {
        // Wait for the real card at the landing place, then take the dragged one away in the same
        // frame, before the real one's arrival animation can show.
        const want = centre(spot.land);
        const tol = Math.max(spot.land.w, spot.land.h) * 0.6;
        const cards = () => board.querySelectorAll<HTMLElement>('.bc[data-handle]');
        const near = (el: HTMLElement, o: DOMRect) => {
          const r = el.getBoundingClientRect();
          const c = { x: r.x - o.x + r.width / 2, y: r.y - o.y + r.height / 2 };
          return Math.hypot(c.x - want.x, c.y - want.y) <= tol;
        };
        // A card already at the landing place is not the new one (the element of the played card
        // may be a new one or the hand card's own, moved).
        const o0 = board.getBoundingClientRect();
        const there = new Set([...cards()].filter((el) => near(el, o0)));
        const look = () => {
          if (live.current !== d) return;
          const o = board.getBoundingClientRect();
          for (const el of cards()) {
            if (there.has(el) || !near(el, o)) continue;
            el.style.animation = 'none';
            end(d);
            return;
          }
        };
        const obs = new MutationObserver(look);
        obs.observe(board, {
          childList: true,
          subtree: true,
          attributes: true,
          attributeFilter: ['style', 'class', 'data-zone'],
        });
        const timer = setTimeout(fade, HANDOFF_MS);
        stopHandoff = () => {
          obs.disconnect();
          clearTimeout(timer);
        };
        spot.drop();
        look();
        return;
      }
      spot.drop();
      fade();
    };
    cancelRef.current = () => {
      const d = live.current;
      if (!d) return;
      if (!d.started) live.current = null;
      else if (d.phase === 'drag') release(d, true, false);
      else if (d.phase === 'land' && !stopHandoff) {
        // The state moved on before the card landed: it goes home and nothing is done.
        d.phase = 'home';
        d.phaseAt = performance.now();
        d.over = -1;
        d.pos.aim(0, 0, true);
        run();
      }
    };

    // ---- Pointer events ----
    // A second finger anywhere while one is dragging: the drag is called off.
    const another = (e: PointerEvent) => {
      const d0 = live.current;
      if (d0?.started && d0.phase === 'drag' && e.pointerId !== d0.pointerId)
        release(d0, true, false);
    };
    const down = (e: PointerEvent) => {
      // A card still springing home is put home at once: the new press is not kept waiting. A card
      // still landing is not (its move has not been made yet).
      if (live.current?.phase === 'home') end(live.current);
      if (live.current) return;
      if (e.button !== 0) return;
      const t = e.target as HTMLElement | null;
      if (!t || !board.contains(t)) return;
      const src = sourceRef.current(t, { x: e.clientX, y: e.clientY });
      if (!src || (src.spots.length === 0 && !(src.el && src.onRefused))) return;
      const o = board.getBoundingClientRect();
      const p = local(e, o);
      live.current = {
        src,
        x0: p.x,
        y0: p.y,
        t0: e.timeStamp,
        pointerId: e.pointerId,
        touch: e.pointerType === 'touch',
        started: false,
        dead: false,
        phase: 'drag',
        phaseAt: 0,
        refused: false,
        mode: 'full',
        mat: false,
        o,
        p,
        ghost: null,
        aim: null,
        finger: null,
        home: { x: 0, y: 0, w: 0, h: 0 },
        over: -1,
        snapKey: '',
        pos: new Follow(),
        scale: { x: 1, v: 0 },
        tilt: { x: 0, v: 0 },
        rx: { x: 0, v: 0 },
        ry: { x: 0, v: 0 },
        vy: 0,
        lastPy: p.y,
        vx: 0,
        lastPx: p.x,
        lastT: 0,
      };
    };
    const onMove = (e: PointerEvent) => {
      const d = live.current;
      if (!d || e.pointerId !== d.pointerId || d.dead || d.phase !== 'drag') return;
      d.p = local(e, d.o);
      if (!d.started) {
        if (
          d.touch &&
          !inTime(e, d.t0) &&
          !dragged(e, { x: d.x0 + d.o.x, y: d.y0 + d.o.y, t: d.t0 })
        ) {
          d.dead = true;
          return;
        }
        if (Math.hypot(d.p.x - d.x0, d.p.y - d.y0) < dragDist(e.pointerType)) return;
        start(d);
      }
      e.preventDefault();
      // By finger the card above the fingertip is judged first, then the fingertip itself: a target
      // at the screen's edge (the hand strip) is reached with the finger where the card cannot go.
      let over = hit(d, aimPoint(d));
      if (over < 0 && d.touch) over = hit(d, d.p);
      if (over !== d.over) {
        d.over = over;
        mark(d, true);
        setView({ spots: d.src.spots, over, src: d.src });
        if (over < 0) board.dataset.nodrop = '1';
        else delete board.dataset.nodrop;
      }
      if (d.ghost) {
        aimGhost(d);
        d.ghost.classList.toggle('near', over >= 0);
      }
      run();
    };
    const up = (e: PointerEvent) => {
      if (swallowRelease) {
        swallowRelease = false;
        swallowClick();
      }
      const d = live.current;
      if (!d || e.pointerId !== d.pointerId) return;
      if (!d.started) {
        live.current = null;
        return;
      }
      if (d.phase !== 'drag') return;
      release(d, e.type === 'pointercancel', true);
    };
    const key = (e: KeyboardEvent) => {
      const d = live.current;
      if (e.key !== 'Escape' || !d?.started || d.phase !== 'drag') return;
      e.preventDefault();
      e.stopPropagation();
      release(d, true, false);
    };
    const noNative = (e: Event) => e.preventDefault();
    // A finger that lifts while it still moves is a fling to Chromium, even where `touch-action` allows
    // no scroll. The next tap then only stops the fling: it makes no click, however much later it
    // comes. A drag's moves are ours, so there is no fling.
    const noFling = (e: TouchEvent) => {
      if (live.current?.started && e.cancelable) e.preventDefault();
    };
    board.addEventListener('pointerdown', down);
    window.addEventListener('pointerdown', another, true);
    board.addEventListener('dragstart', noNative);
    board.addEventListener('touchmove', noFling, { passive: false });
    window.addEventListener('pointermove', onMove, { passive: false });
    window.addEventListener('pointerup', up);
    window.addEventListener('pointercancel', up);
    window.addEventListener('keydown', key, true);
    return () => {
      board.removeEventListener('pointerdown', down);
      window.removeEventListener('pointerdown', another, true);
      board.removeEventListener('dragstart', noNative);
      board.removeEventListener('touchmove', noFling);
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', up);
      window.removeEventListener('pointercancel', up);
      window.removeEventListener('keydown', key, true);
      alive = false;
      cancelRef.current = null;
      if (live.current) end(live.current);
      else {
        delete board.dataset.dragging;
        delete board.dataset.nodrop;
        board.querySelectorAll<HTMLElement>('[data-drag]').forEach((n) => delete n.dataset.drag);
      }
    };
  }, [board, enabled]);

  const over = view && view.over >= 0 ? view.spots[view.over] : undefined;
  const overlay = (
    <div className="drag-layer" aria-hidden="true">
      {view?.spots.map((s, i) => (
        <span
          key={s.key}
          className={`dspot ${s.tone} ${s.handle ? 'on-card' : ''} ${i === view.over ? 'over' : ''}`}
          style={{
            left: s.rect.x - (s.handle ? 5 : 0),
            top: s.rect.y - (s.handle ? 5 : 0),
            width: s.rect.w + (s.handle ? 10 : 0),
            height: s.rect.h + (s.handle ? 10 : 0),
          }}
        >
          <span className="dspot-label">
            <b>{s.label}</b>
            {s.sub && <span>{s.sub}</span>}
          </span>
        </span>
      ))}
      {over?.land && !over.handle && (
        // Where the card will go: a faint outline of it in its place.
        <span
          className={`dland ${over.tone}`}
          style={{ left: over.land.x, top: over.land.y, width: over.land.w, height: over.land.h }}
        />
      )}
      <div ref={layer} className="drag-ghosts" />
      <div ref={notes} className="drag-notes" />
    </div>
  );
  return {
    overlay,
    dragging: view !== null,
    kind: view?.src.kind ?? null,
    from: view?.src.from ?? null,
    over: over?.key ?? null,
  };
}
