/**
 * The attack line (owner, 2026-12-26: "A, with D's lift"): a red arrow that widens from the attacker to
 * a solid point on its target, with a dark edge so it reads over any card. The board draws it for a
 * declared attack, the drag layer while one is being pulled.
 */
import type { Rect } from './layout.ts';

export interface Pt {
  x: number;
  y: number;
}

export const middle = (r: Rect): Pt => ({ x: r.x + r.w / 2, y: r.y + r.h / 2 });

/** Where the line from the middle of `r` to `to` leaves `r`, `out` px outside it. */
export function edgeOf(r: Rect, to: Pt, out = 0): Pt {
  const c = middle(r);
  const dx = to.x - c.x;
  const dy = to.y - c.y;
  if (!dx && !dy) return c;
  const k = Math.min(
    dx ? (r.w / 2 + out) / Math.abs(dx) : Infinity,
    dy ? (r.h / 2 + out) / Math.abs(dy) : Infinity,
  );
  return k >= 1 ? to : { x: c.x + dx * k, y: c.y + dy * k };
}

/** The arrow's outline from `a` to `b`; `small` on a phone. */
export function arrowPath(a: Pt, b: Pt, small = false): string {
  const L = Math.hypot(b.x - a.x, b.y - a.y);
  if (L < 1) return '';
  const u = { x: (b.x - a.x) / L, y: (b.y - a.y) / L };
  const h = Math.min(small ? 20 : 34, 0.4 * L);
  const [tail, neck, wing] = small ? [2, 5, 13] : [3, 9, 22];
  const at = (along: number, side: number) =>
    `${(a.x + u.x * along - u.y * side).toFixed(1)},${(a.y + u.y * along + u.x * side).toFixed(1)}`;
  return `M${at(0, -tail)} L${at(L - h, -neck)} L${at(L - h, -wing)} L${at(L, 0)} L${at(L - h, wing)} L${at(L - h, neck)} L${at(0, tail)} Z`;
}

/** The arrow between two cards of the board, over its whole size. */
export function AttackArrow({
  from,
  to,
  aiming,
  small,
  w,
  h,
}: {
  from: Rect;
  to: Rect;
  /** Not declared yet: it stands still. */
  aiming: boolean;
  small?: boolean;
  w: number;
  h: number;
}) {
  const a = edgeOf(from, middle(to));
  const b = edgeOf(to, middle(from), 2);
  const L = Math.hypot(b.x - a.x, b.y - a.y);
  return (
    <svg
      className={`arrow attack-arrow${aiming ? ' aiming' : ''}`}
      width={w}
      height={h}
      aria-hidden="true"
    >
      <path
        // A new pair of cards draws itself again.
        key={`${from.x},${from.y}>${to.x},${to.y}`}
        d={arrowPath(a, b, small)}
        style={{
          transformOrigin: `${a.x}px ${a.y}px`,
          ['--len' as string]: L,
        }}
      />
    </svg>
  );
}
