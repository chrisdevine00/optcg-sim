/**
 * What a hit looks like on the mat: the Leader flashes red as the top Life card leaves for its hand, a
 * Character that is K.O.'d is marked before it slides to the trash. About half a second each; the board
 * shakes only when a Leader is hit. With Effects "Calm" or reduced motion nothing moves: the red line
 * and the new count say it.
 */
import { useLayoutEffect, useRef } from 'react';
import type { PlayerId, ProjectedView } from '@optcg/engine';
import { fxOn } from '../../art/effects.ts';
import { middle } from '../board/AttackArrow.tsx';
import type { Layout, Rect } from '../board/layout.ts';

const HIT_MS = 620;

export function useHits(
  board: HTMLElement | null,
  view: ProjectedView,
  L: Layout,
  pos: ReadonlyMap<string, Rect & { zone: string }>,
) {
  const seen = useRef<{
    life: Record<PlayerId, number>;
    trash: Record<PlayerId, number>;
    chars: Map<string, { owner: PlayerId; at: Rect }>;
    turn: number;
    over: boolean;
  } | null>(null);
  useLayoutEffect(() => {
    const chars = new Map<string, { owner: PlayerId; at: Rect }>();
    for (const p of ['p1', 'p2'] as const)
      for (const c of view.zones[p].characters) {
        const at = pos.get(c.handle);
        if (at) chars.set(c.handle, { owner: p, at });
      }
    const was = seen.current;
    const now = {
      life: { p1: view.zones.p1.life.length, p2: view.zones.p2.life.length },
      trash: { p1: view.zones.p1.trash.length, p2: view.zones.p2.trash.length },
      chars,
      turn: view.turn.number,
      over: !!view.result,
    };
    seen.current = now;
    if (!board || !was || now.turn < was.turn) return;
    const me = view.player;
    // The hit that ends the game takes no Life card. It shows as the game ends, and not again: the last
    // board is still drawn anew each time a card is looked at.
    const ended = now.over && !was.over ? view.result : undefined;
    const add = (cls: string, ms: number) => {
      const n = document.createElement('div');
      n.className = cls;
      n.setAttribute('aria-hidden', 'true');
      board.append(n);
      setTimeout(() => n.remove(), ms);
      return n;
    };
    for (const p of ['p1', 'p2'] as const) {
      const mine = p === me;
      const beaten = !!ended && 'winner' in ended && ended.winner !== p;
      const lost = was.life[p] > now.life[p];
      if (lost || (beaten && /Leader|life/i.test(ended.reason))) {
        const leader = board.querySelector<HTMLElement>(
          `.mc[data-handle="${CSS.escape(view.zones[p].leader[0]?.handle ?? '')}"]`,
        );
        if (leader) leader.dataset.hit = '';
        board.setAttribute('data-hit', mine ? 'me' : 'them');
        const shake = mine ? 'fx-shake' : 'fx-thud';
        if (fxOn()) board.classList.add(shake);
        setTimeout(() => {
          delete leader?.dataset.hit;
          board.removeAttribute('data-hit');
          board.classList.remove(shake);
        }, HIT_MS);
        // Theirs goes to a hand that is only backs: one travels there. (Yours is seen arriving.)
        if (lost && !mine && fxOn()) {
          const c = L.card;
          const from = middle(L.opp.life);
          const to = middle(L.oppHand);
          const back = add('mat-ghost back', 460);
          Object.assign(back.style, {
            width: `${c.w}px`,
            height: `${c.h}px`,
            left: `${from.x - c.w / 2}px`,
            top: `${from.y - c.h / 2}px`,
          });
          back.animate(
            [
              { transform: 'rotate(270deg)' },
              { transform: 'rotate(240deg) scale(1.12)', offset: 0.35 },
              {
                transform: `translate(${to.x - from.x}px, ${to.y - from.y - c.h * 0.3}px) rotate(180deg) scale(.9)`,
                opacity: 0.6,
              },
            ],
            { duration: 460, easing: 'cubic-bezier(.4,0,.2,1)' },
          );
        }
      }
      if (now.trash[p] > was.trash[p])
        for (const [h, c] of was.chars)
          if (c.owner === p && !now.chars.has(h)) {
            const ko = add('mat-ko', 660);
            ko.textContent = 'K.O.';
            const m = middle(c.at);
            ko.style.left = `${m.x}px`;
            ko.style.top = `${m.y}px`;
          }
    }
  });
}
