/** Where the dice are on a board: each player's half of it, clear of the bar between them. */
import type { PlayerId } from '@optcg/engine';
import type { Layout, Rect } from '../board/layout.ts';
import type { Table } from './stage.ts';

const inset = ({ x, y, w, h }: Rect, by: number): Rect => ({
  x: x + by,
  y: y + by,
  w: Math.max(1, w - 2 * by),
  h: Math.max(1, h - 2 * by),
});

export function diceTable(L: Layout, me: PlayerId): Table {
  const page = L.mat?.page ?? { x: 0, y: 0, w: L.boardW, h: L.H };
  const bar = L.mat?.bar ?? L.mid;
  const edge = Math.round(Math.min(100, Math.max(40, L.card.w * 0.62)));
  const bottom = page.y + page.h;
  const side = (s: Layout['me'], half: Rect, right: boolean) => {
    // (A die may lean out over its area by half its width: its corners reach further than its faces.)
    const area = inset(half, edge * 0.8);
    // The empty Character area; a small window's rows have none, and there it is the middle.
    const free = s.charArea ?? { ...half, y: half.y + half.h * 0.3, h: half.h * 0.4 };
    const rest = inset(free, Math.min(edge * 0.75, free.h / 2 - 1));
    return {
      area,
      rest,
      home: { x: rest.x + rest.w * (right ? 0.72 : 0.28), y: rest.y + rest.h / 2 },
    };
  };
  const mine = side(
    L.me,
    { x: page.x, y: bar.y + bar.h, w: page.w, h: bottom - bar.y - bar.h },
    true,
  );
  const theirs = side(L.opp, { x: page.x, y: page.y, w: page.w, h: bar.y - page.y }, false);
  return {
    page,
    edge,
    sides: me === 'p1' ? { p1: mine, p2: theirs } : { p1: theirs, p2: mine },
  };
}
