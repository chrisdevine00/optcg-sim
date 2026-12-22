/** Where the mat shows what the player is asked, and how a floating box finds its spot there. */
import type { Rect } from '../board/layout.ts';
import type { MatRects } from '../board/matLayout.ts';
import type { FindSpot, Spot } from '../game/beside.ts';
import type { G } from '../game/ui.ts';

/**
 * `beside` the card it is about; `centre`, over the midline and the opponent's side; a `sheet` from
 * the bottom edge; or on the midline `plate`, where there is nothing to float.
 */
export type MatPlace = 'beside' | 'centre' | 'sheet' | 'plate';

/** A card a prompt can sit beside. */
function onBoard(g: G, h: string | undefined): string | null {
  const zone = h ? g.cardOf(h)?.zone : undefined;
  return h && ['leader', 'characters', 'stage'].includes(zone ?? '') ? h : null;
}

/** The place of what the player sees now. A sheet covers your side, so it never asks for a card there. */
export function placeFor(g: G): MatPlace {
  const { view, ctl } = g;
  if (view.result || ctl.newHand) return 'centre';
  // The battle's numbers stay beside the attacked card while the other side decides.
  if (!g.mine) return view.battle ? 'beside' : 'plate';
  switch (g.legal.kind) {
    case 'main':
      return g.ui.kind === 'confirm' ? 'beside' : 'plate';
    case 'block':
    case 'counter':
      return 'beside';
    case 'trigger':
      // Hidden (hotseat), your hand area is what shows the card: it stays clear.
      return ctl.revealed() ? 'sheet' : 'centre';
    case 'choose':
    case 'order':
    case 'optional':
      if (g.looked.length > 0) return 'sheet';
      // Modes, numbers, DON!! by place: not about one card.
      if ([...g.legal.picks.values()].some((a) => typeof a.choice !== 'string')) return 'centre';
      return onBoard(g, view.decision?.source?.handle) ? 'beside' : 'centre';
    default:
      return 'centre';
  }
}

export const MIDLINE = '.zone.midline';
/** The selector of what a floating prompt is placed by: the card it is about, or the midline. */
export function matAnchor({ ui, view, mine, legal, ...g }: G, place: MatPlace): string {
  const defends = legal.kind === 'block' || legal.kind === 'counter';
  const h =
    ui.kind === 'confirm'
      ? ui.target
      : view.battle && (!mine || defends)
        ? view.battle.target
        : view.decision?.source?.handle;
  return place === 'beside' && h && g.cardOf(h) ? `[data-handle="${h}"]` : MIDLINE;
}

const GAP = 6;
const EDGE = 4;
const STEP = 12;
/** A box is not made shorter than this to fit. */
const LEAST = 200;

const cover = (a: Rect, b: Rect, pad = 0) =>
  Math.max(0, Math.min(a.x + a.w, b.x + b.w + pad) - Math.max(a.x, b.x - pad)) *
  Math.max(0, Math.min(a.y + a.h, b.y + b.h + pad) - Math.max(a.y, b.y - pad));

/**
 * The clear spot nearest to `at`: off every card that can be tapped, and never over a card of the
 * battle, a bar or the plate's buttons. Lower only when that brings it much nearer. `over`: at the
 * midline, for what has no card to sit beside: above it, over the opponent's side.
 */
const finder =
  (over: boolean): FindSpot =>
  ({ w, h, board, bounds, keep, ...page }) => {
    const local = (b: DOMRect) => ({
      x: b.x - board.x,
      y: b.y - board.y,
      w: b.width,
      h: b.height,
    });
    const at = local(page.at);
    const [hard, busy, soft] = [page.hard, page.busy, page.soft].map((l) => l.map(local)) as [
      Rect[],
      Rect[],
      Rect[],
    ];
    const never = over ? hard : [...hard, at];
    const clear = (b: Rect, of: Rect[]) => of.every((x) => cover(b, x, 3) === 0);
    const inside = (b: Rect) =>
      b.x >= EDGE && b.y >= EDGE && b.x + w <= bounds.w - EDGE && b.y + b.h <= bounds.h - EDGE;
    // It holds still, unless it would now cover what it must not, or a card to be tapped (a hand
    // that has just been shown).
    if (keep) {
      const b = { x: keep.left, y: keep.top, w, h: Math.min(h, keep.maxH ?? h) };
      const grown = keep.maxH !== undefined || inside(b);
      if (grown && clear(b, never) && clear(b, busy)) return keep;
    }
    const cx = at.x + at.w / 2;
    const cy = at.y + at.h / 2;
    const range = (size: number, max: number) => {
      const out: number[] = [];
      for (let v = EDGE; v <= max - size - EDGE; v += STEP) out.push(v);
      out.push(max - size - EDGE);
      return out;
    };
    let pick: Spot | null = null;
    let least = Infinity;
    const look = (height: number, cost: (b: Rect) => number | null) => {
      for (const x of [at.x + at.w + GAP, at.x - w - GAP, cx - w / 2, ...range(w, bounds.w)])
        for (const y of [
          at.y - height - GAP,
          at.y + at.h + GAP,
          cy - height / 2,
          ...range(height, bounds.h),
        ]) {
          const b = { x, y, w, h: height };
          if (!inside(b)) continue;
          const extra = cost(b);
          if (extra === null) continue;
          const dx = Math.max(at.x - x - w, x - at.x - at.w, 0);
          const dy = Math.max(at.y - y - height, y - at.y - at.h, 0);
          const score =
            Math.hypot(dx, dy) +
            (over
              ? 0.3 * Math.abs(x + w / 2 - cx) + (y + height > at.y ? 400 : 0)
              : 0.05 * Math.hypot(x + w / 2 - cx, y + height / 2 - cy)) +
            0.002 * soft.reduce((n, s) => n + cover(b, s), 0) +
            // (Every line it loses has to be scrolled to.)
            3 * (h - height) +
            extra;
          if (score < least) {
            least = score;
            pick = { left: x, top: y, ...(height < h ? { maxH: height } : {}) };
          }
        }
    };
    for (const k of [1, 0.9, 0.8, 0.7, 0.55]) {
      const height = k === 1 ? h : Math.max(Math.min(h, LEAST), Math.round(h * k));
      look(height, (b) => (clear(b, never) && clear(b, busy) ? 0 : null));
    }
    // Nowhere clear: over as little as can be of the cards, still never over the rest.
    if (!pick)
      look(h, (b) => (clear(b, never) ? 0.05 * busy.reduce((n, x) => n + cover(b, x), 0) : null));
    return pick ?? { left: (bounds.w - w) / 2, top: EDGE };
  };

export const besideSpot = finder(false);
export const centreSpot = finder(true);
/** The result: nothing on the board is left to tap, so it is in the middle, whatever is there. */
export const resultSpot: FindSpot = (c) => centreSpot({ ...c, busy: [], soft: [], keep: null });

/** The mat's preview: over the opponent's side, at the end away from the card it shows. */
export function matDock(mat: MatRects, card: DOMRect | null): Rect {
  const { hold, menu, plate } = mat;
  const w = 320;
  const y = menu.y + menu.h + 4;
  const right = !card || card.x + card.width / 2 < hold.x + hold.w / 2;
  return { x: right ? hold.x + hold.w - w : hold.x, y, w, h: plate.y - 4 - y };
}
