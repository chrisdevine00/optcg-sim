/**
 * How cards travel on the mat. After every change the board looks where each card was and where it is
 * now: a card that is new in its place arrives from where it came (the hand, the deck, the Life pile),
 * and one the opponent plays turns to face you for a moment first, as it would be shown across a table.
 *
 * It reads only what is drawn. With reduced motion nothing flies; with Effects "Calm" cards slide and
 * nothing is shown large.
 */
import { useLayoutEffect, useRef } from 'react';
import type { PlayerId, ProjectedView } from '@optcg/engine';
import { fxOn, motionReduced } from '../../art/effects.ts';
import type { Layout, Rect } from '../board/layout.ts';
import { middle, type Pt } from '../board/AttackArrow.tsx';

interface Place {
  zone: string;
  at: Pt;
  w: number;
}
interface Seen {
  places: Map<string, Place>;
  life: number;
  trash: Record<PlayerId, string | undefined>;
  turn: number;
}

/** A dropped card is where the drag left it: it does not fly there again. */
const DROP_MS = 700;

export function useFlights(
  board: HTMLElement | null,
  view: ProjectedView,
  L: Layout,
  pos: ReadonlyMap<string, Rect & { zone: string }>,
) {
  const seen = useRef<Seen | null>(null);
  useLayoutEffect(() => {
    const me = view.player;
    const opp: PlayerId = me === 'p1' ? 'p2' : 'p1';
    const was = seen.current;
    const places = new Map<string, Place>();
    for (const [h, r] of pos) places.set(h, { zone: r.zone, at: middle(r), w: Math.min(r.w, r.h) });
    const now: Seen = {
      places,
      life: view.zones[me].life.length,
      trash: { p1: view.zones.p1.trash[0]?.handle, p2: view.zones.p2.trash[0]?.handle },
      turn: view.turn.number,
    };
    seen.current = now;
    if (!board || !was || motionReduced() || now.turn < was.turn) return;
    const dropped = Number(board.dataset.dropped ?? 0);
    const justDropped = performance.now() - dropped < DROP_MS;

    const slide = (el: Element | null, to: Pt, from: Pt, k: number, i: number) => {
      if (!el) return;
      const dx = from.x - to.x;
      const dy = from.y - to.y;
      if (Math.hypot(dx, dy) < 4) return;
      const own = el.closest<HTMLElement>('.mc');
      if (own) own.dataset.flying = '';
      const a = el.animate(
        [
          { transform: `translate(${dx}px, ${dy}px) scale(${k})` },
          { transform: `translate(${dx * 0.3}px, ${dy * 0.3 - 18}px) scale(1.06)`, offset: 0.6 },
          { transform: getComputedStyle(el).transform },
        ],
        { duration: 340, delay: i * 70, easing: 'cubic-bezier(.22,.9,.3,1)', fill: 'backwards' },
      );
      a.onfinish = a.oncancel = () => {
        if (own) delete own.dataset.flying;
      };
    };
    /** It faces you, large, then goes to its place on their side. */
    const show = (el: Element | null, to: Pt) => {
      if (!el) return;
      const own = el.closest<HTMLElement>('.mc');
      const from = middle(L.oppHand);
      const c = { x: L.axis, y: L.mid.y - L.card.h * 0.9 };
      const at = (p: Pt, turn: number, k: number) =>
        `translate(${p.x - to.x}px, ${p.y - to.y}px) rotate(${turn}deg) scale(${k})`;
      if (own) own.dataset.flying = 'shown';
      const a = el.animate(
        [
          { transform: at(from, 0, 0.8), easing: 'cubic-bezier(.2,.8,.2,1)' },
          { transform: at(c, 180, 1.55), offset: 0.24 },
          {
            transform: at(c, 180, 1.55),
            offset: 0.74,
            easing: 'cubic-bezier(.5,0,.2,1)',
          },
          { transform: at(to, 0, 1) },
        ],
        { duration: 1250 },
      );
      a.onfinish = a.oncancel = () => {
        if (own) delete own.dataset.flying;
      };
    };

    let drawn = 0;
    for (const [h, p] of places) {
      const before = was.places.get(h);
      if (before && before.zone === p.zone) continue;
      if (justDropped && p.zone.startsWith('my-')) continue;
      const el = board.querySelector(`.mc[data-handle="${CSS.escape(h)}"] > .mc-lift`);
      if (before) slide(el, p.at, before.at, before.w / p.w, 0);
      else if (p.zone === 'hand') {
        const from = now.life < was.life ? L.me.life : L.me.deck;
        slide(el, p.at, middle(from), 0.95, drawn++);
      } else if (p.zone === 'opp-chars' || p.zone === 'opp-row') {
        if (fxOn()) show(el, p.at);
        else slide(el, p.at, middle(L.oppHand), 0.9, 0);
      }
    }
    // The card on top of a trash: from where it stood, or shown first when the opponent used it.
    for (const p of ['p1', 'p2'] as const) {
      const top = now.trash[p];
      if (!top || top === was.trash[p]) continue;
      const el = board.querySelector(`.trash[data-hold="${CSS.escape(top)}"] .trash-face`);
      const to = middle(p === me ? L.me.trash : L.opp.trash);
      const before = was.places.get(top);
      if (before) slide(el, to, before.at, 1, 0);
      else if (p === opp && fxOn()) show(el, to);
    }
  });
}
