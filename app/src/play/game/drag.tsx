/**
 * Drag and drop on the board (board.md §4.3, M11): an accelerator over click and keyboard, never a
 * different rule. A drag starts after 6 px of movement on a card (or DON!! token) that has a legal
 * move; only the allowed spots light, each with a label; a drop on one runs the same code path as
 * the click flow (a play goes through the waste check, an attack still stops at the confirm step);
 * a drop anywhere else, or Escape, sends the card home. The caller decides what is legal: this file
 * knows nothing about rules.
 *
 * The ghost and the aiming line are drawn imperatively (they follow the pointer every frame); the
 * spots are React state, which changes only when the pointer enters or leaves one.
 */
import { useEffect, useRef, useState, type ReactNode } from 'react';
import type { Rect } from '../board/layout.ts';

export interface DropSpot {
  key: string;
  rect: Rect;
  label: string;
  sub?: string;
  tone: 'play' | 'attack' | 'don';
  /** The spot is a card (its ring hugs the card; the label hangs below it). */
  handle?: string;
  drop: () => void;
}

export interface DragSource {
  kind: 'play' | 'attack' | 'don';
  /** The element that is picked up (a card) or aimed from (an attacker); null for a DON!! token. */
  el: HTMLElement | null;
  spots: DropSpot[];
}

const DIST = 6;
const EASE = 'cubic-bezier(0.2, 0, 0, 1)';
const DECEL = 'cubic-bezier(0, 0, 0, 1)';
const reduced = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

interface Live {
  src: DragSource;
  x0: number;
  y0: number;
  started: boolean;
  ghost: HTMLElement | null;
  aim: SVGPathElement | null;
  home: { x: number; y: number; w: number; h: number };
  over: number;
  lastX: number;
  pointerId: number;
}

export function useBoardDrag(
  /** The board element (held in state, so a remounted board is bound again). */
  board: HTMLElement | null,
  /** What a press on `target` may drag, from the current legal actions; null for nothing. */
  sourceOf: (target: HTMLElement) => DragSource | null,
  enabled: boolean,
  /**
   * Changes whenever what a drag was started against may no longer hold (a new decision, the hand
   * hidden): a drag in progress is cancelled, so a drop never acts on a state that has moved on.
   */
  cancelKey: string,
): { overlay: ReactNode; dragging: boolean } {
  const [view, setView] = useState<{ spots: DropSpot[]; over: number } | null>(null);
  const layer = useRef<HTMLDivElement>(null);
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
    // A piece that is settling after a drop: no second drag starts until it has landed.
    let settling = false;
    // Escape ended a drag while the button was still down: the click of its release is swallowed.
    let swallowRelease = false;
    const origin = () => board.getBoundingClientRect();
    const local = (e: PointerEvent) => {
      const o = origin();
      return { x: e.clientX - o.x, y: e.clientY - o.y };
    };
    const mark = (d: Live, on: boolean) => {
      if (on) board.dataset.dragging = d.src.kind;
      else delete board.dataset.dragging;
      if (d.src.el) {
        if (on) d.src.el.dataset.drag = d.src.kind === 'attack' ? 'aim' : 'src';
        else delete d.src.el.dataset.drag;
      }
      for (const s of d.src.spots) {
        const el = s.handle
          ? board.querySelector<HTMLElement>(`[data-handle="${s.handle}"]`)
          : null;
        if (!el) continue;
        if (on) el.dataset.drag = 'target';
        else delete el.dataset.drag;
      }
    };
    const cleanup = (d: Live) => {
      mark(d, false);
      layer.current?.replaceChildren();
      delete board.dataset.nodrop;
      live.current = null;
      setView(null);
    };
    const start = (d: Live, p: { x: number; y: number }) => {
      d.started = true;
      mark(d, true);
      const o = origin();
      if (d.src.kind === 'attack' && d.src.el) {
        const r = d.src.el.getBoundingClientRect();
        d.home = { x: r.x - o.x, y: r.y - o.y, w: r.width, h: r.height };
        const NS = 'http://www.w3.org/2000/svg';
        const svg = document.createElementNS(NS, 'svg');
        svg.setAttribute('class', 'drag-aim');
        svg.setAttribute('width', String(o.width));
        svg.setAttribute('height', String(o.height));
        const el = (name: string, attrs: Record<string, string>) => {
          const n = document.createElementNS(NS, name);
          for (const [k, v] of Object.entries(attrs)) n.setAttribute(k, v);
          return n;
        };
        const marker = el('marker', {
          id: 'drag-aim-head',
          viewBox: '0 0 10 10',
          refX: '6',
          refY: '5',
          markerWidth: '4',
          markerHeight: '4',
          orient: 'auto',
        });
        marker.append(el('path', { d: 'M0,0 L10,5 L0,10 z', fill: 'var(--color-attack)' }));
        const defs = el('defs', {});
        defs.append(marker);
        const line = el('path', {
          fill: 'none',
          stroke: 'var(--color-attack)',
          'stroke-width': '4',
          'stroke-linecap': 'round',
          'marker-end': 'url(#drag-aim-head)',
        });
        svg.append(defs, line);
        layer.current?.append(svg);
        d.aim = line as SVGPathElement;
      } else if (d.src.kind === 'play' && d.src.el) {
        const r = d.src.el.getBoundingClientRect();
        d.home = { x: r.x - o.x, y: r.y - o.y, w: r.width, h: r.height };
        const ghost = d.src.el.cloneNode(true) as HTMLElement;
        ghost.removeAttribute('id');
        ghost.removeAttribute('data-handle');
        ghost.removeAttribute('data-zone');
        ghost.removeAttribute('data-item');
        ghost.removeAttribute('data-drag');
        ghost.tabIndex = -1;
        ghost.setAttribute('aria-hidden', 'true');
        ghost.className = 'bc drag-ghost';
        ghost.querySelectorAll('.tags, .sr-only, .bp, .glyph, .cchip').forEach((n) => n.remove());
        Object.assign(ghost.style, {
          left: `${d.home.x}px`,
          top: `${d.home.y}px`,
          width: `${d.home.w}px`,
          height: `${d.home.h}px`,
          transform: '',
        });
        layer.current?.append(ghost);
        d.ghost = ghost;
      } else {
        const tok = document.createElement('span');
        tok.className = 'tok drag-ghost';
        tok.textContent = '◆';
        // The size of a DON!! card in the cost area (card-sized on the playmat), else a token.
        const like = document
          .querySelector('.board [data-zid="costArea"] .tok:not(.r)')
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
      requestAnimationFrame(() => d.ghost?.classList.add('lifted'));
      setView({ spots: d.src.spots, over: -1 });
      void p;
    };
    // The spot under the pointer; failing that, the nearest one within 8 px (so a near miss still lands).
    const hit = (d: Live, p: { x: number; y: number }) => {
      const within = (s: DropSpot, m: number) =>
        p.x >= s.rect.x - m &&
        p.x <= s.rect.x + s.rect.w + m &&
        p.y >= s.rect.y - m &&
        p.y <= s.rect.y + s.rect.h + m;
      const inside = d.src.spots.findIndex((s) => within(s, 0));
      if (inside >= 0) return inside;
      let best = -1;
      let bestD = Infinity;
      d.src.spots.forEach((s, i) => {
        if (!within(s, 8)) return;
        const dist = Math.hypot(p.x - (s.rect.x + s.rect.w / 2), p.y - (s.rect.y + s.rect.h / 2));
        if (dist < bestD) {
          bestD = dist;
          best = i;
        }
      });
      return best;
    };
    const move = (d: Live, p: { x: number; y: number }) => {
      const over = hit(d, p);
      if (over !== d.over) {
        d.over = over;
        setView({ spots: d.src.spots, over });
        if (over < 0) board.dataset.nodrop = '1';
        else delete board.dataset.nodrop;
      }
      const spot = over >= 0 ? d.src.spots[over]! : null;
      if (d.aim) {
        const fx = d.home.x + d.home.w / 2;
        const fy = d.home.y + d.home.h / 2;
        const tx = spot ? spot.rect.x + spot.rect.w / 2 : p.x;
        const ty = spot ? spot.rect.y + spot.rect.h / 2 : p.y;
        d.aim.setAttribute(
          'd',
          `M${fx},${fy} Q${(fx + tx) / 2 + (ty - fy) * 0.08},${(fy + ty) / 2} ${tx},${ty}`,
        );
        return;
      }
      if (!d.ghost) return;
      let dx = p.x - d.x0;
      let dy = p.y - d.y0;
      let tilt = Math.max(-5, Math.min(5, (p.x - d.lastX) * 0.9));
      d.lastX = p.x;
      // A spot that is a card pulls the ghost to its centre; an area lets it follow the pointer.
      const snap = !!spot?.handle;
      if (spot && snap) {
        dx = spot.rect.x + spot.rect.w / 2 - (d.home.x + d.home.w / 2);
        dy = spot.rect.y + spot.rect.h / 2 - (d.home.y + d.home.h / 2);
        tilt = 0;
      }
      const rm = reduced();
      d.ghost.style.transition = rm
        ? 'none'
        : snap
          ? `transform 90ms ${EASE}`
          : 'transform 60ms linear';
      d.ghost.style.transform = `translate(${dx}px, ${dy}px) scale(${snap ? 1.02 : 1.06}) rotate(${rm ? 0 : tilt}deg)`;
    };
    const settle = (el: HTMLElement, transform: string, ms: number, fade: boolean) =>
      new Promise<void>((res) => {
        const dur = reduced() ? 0 : ms;
        el.style.transition = `transform ${dur}ms ${DECEL}, opacity ${dur}ms ${DECEL}`;
        el.classList.remove('lifted');
        el.style.transform = transform;
        if (fade) el.style.opacity = '0';
        setTimeout(res, dur + 20);
      });
    // The click that follows a drag's pointerup must not also act on the card under it.
    const swallowClick = () => {
      const swallow = (e: MouseEvent) => {
        e.stopPropagation();
        e.preventDefault();
      };
      window.addEventListener('click', swallow, { capture: true, once: true });
      setTimeout(() => window.removeEventListener('click', swallow, { capture: true }), 80);
    };
    const finish = async (d: Live, cancel: boolean, released: boolean) => {
      const spot = !cancel && d.over >= 0 ? d.src.spots[d.over]! : null;
      if (released) swallowClick();
      else swallowRelease = true;
      live.current = null;
      settling = true;
      if (d.ghost) {
        if (spot?.handle)
          await settle(
            d.ghost,
            `translate(${spot.rect.x + spot.rect.w / 2 - (d.home.x + d.home.w / 2)}px, ${spot.rect.y + spot.rect.h / 2 - (d.home.y + d.home.h / 2)}px) scale(0.6)`,
            200,
            true,
          );
        else if (spot)
          await settle(
            d.ghost,
            d.ghost.style.transform.replace(/scale\([^)]*\)/, 'scale(1)'),
            120,
            true,
          );
        else await settle(d.ghost, 'translate(0, 0) scale(1)', 220, false);
      }
      settling = false;
      if (!alive) return;
      cleanup(d);
      spot?.drop();
    };
    cancelRef.current = () => {
      const d = live.current;
      if (!d) return;
      if (d.started) void finish(d, true, false);
      else live.current = null;
    };

    const down = (e: PointerEvent) => {
      if (e.button !== 0 || e.pointerType === 'touch' || live.current || settling) return;
      const t = e.target as HTMLElement | null;
      if (!t || !board.contains(t)) return;
      const src = sourceRef.current(t);
      if (!src || src.spots.length === 0) return;
      const p = local(e);
      live.current = {
        src,
        x0: p.x,
        y0: p.y,
        started: false,
        ghost: null,
        aim: null,
        home: { x: 0, y: 0, w: 0, h: 0 },
        over: -1,
        lastX: p.x,
        pointerId: e.pointerId,
      };
    };
    const onMove = (e: PointerEvent) => {
      const d = live.current;
      if (!d || e.pointerId !== d.pointerId) return;
      const p = local(e);
      if (!d.started) {
        if (Math.hypot(p.x - d.x0, p.y - d.y0) < DIST) return;
        start(d, p);
      }
      e.preventDefault();
      move(d, p);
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
      void finish(d, e.type === 'pointercancel', true);
    };
    const key = (e: KeyboardEvent) => {
      const d = live.current;
      if (e.key !== 'Escape' || !d?.started) return;
      e.preventDefault();
      e.stopPropagation();
      void finish(d, true, false);
    };
    const noNative = (e: Event) => e.preventDefault();
    board.addEventListener('pointerdown', down);
    board.addEventListener('dragstart', noNative);
    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', up);
    window.addEventListener('pointercancel', up);
    window.addEventListener('keydown', key, true);
    return () => {
      board.removeEventListener('pointerdown', down);
      board.removeEventListener('dragstart', noNative);
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', up);
      window.removeEventListener('pointercancel', up);
      window.removeEventListener('keydown', key, true);
      alive = false;
      cancelRef.current = null;
      if (live.current) cleanup(live.current);
      else {
        // A piece was settling: clear what it left on the board.
        delete board.dataset.dragging;
        delete board.dataset.nodrop;
        board.querySelectorAll<HTMLElement>('[data-drag]').forEach((n) => delete n.dataset.drag);
      }
    };
  }, [board, enabled]);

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
      <div ref={layer} className="drag-ghosts" />
    </div>
  );
  return { overlay, dragging: view !== null };
}
