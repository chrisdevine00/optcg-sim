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
/** How far the marks of a hand card go up when it is tapped. */
const RISE = 36;

/** Kept clear where a clear place exists: first the marks on the hand (what each card does, what a
 *  staged one adds), then who blocks, the opponent's Life count and the turn (your own Life is in
 *  the panel). The cards themselves come before both. */
export const MARKS = '.bc[data-zone="hand"]:not(:hover, :focus-visible) :is(.tg, .glyph, .cchip)';
export const SIGNS = '.arrow-label, .life-count.top, .mid-turn';

/** A hand card under the finger (or with the focus) comes up for that long. */
export const LIFTED = '.bc[data-zone="hand"]:is(:hover, :focus-visible)';

const cover = (a: Rect, b: Rect, pad = 0) =>
  Math.max(0, Math.min(a.x + a.w, b.x + b.w + pad) - Math.max(a.x, b.x - pad)) *
  Math.max(0, Math.min(a.y + a.h, b.y + b.h + pad) - Math.max(a.y, b.y - pad));

/**
 * The clear spot nearest to `at`: off every card that can be tapped, and never over a card of the
 * battle, a bar or the plate's buttons. Lower only when it fits nowhere whole. `over`: at the
 * midline, for what has no card to sit beside: above it, over the opponent's side.
 */
const finder =
  (over: boolean): FindSpot =>
  ({ w, h, board, bounds, keep, rects, settling, moving, shrinks, ...page }) => {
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
    const [x0, y0] = [bounds.x ?? 0, bounds.y ?? 0];
    const [right, foot] = [x0 + bounds.w, y0 + bounds.h];
    const never = over ? hard : [...hard, at];
    const clear = (b: Rect, of: Rect[]) => of.every((x) => cover(b, x, 3) === 0);
    const [marks, signs] = [rects(MARKS).map(local), rects(SIGNS).map(local)];
    /** More than any distance, for each one covered; a mark is worth more than all the signs. */
    const hides = (b: Rect, still = true) =>
      (still ? 1e6 : 0) * marks.filter((x) => cover(b, x) > 0).length +
      1e4 * signs.filter((x) => cover(b, x) > 0).length;
    /** Better with room for a tapped card to rise: it need not move then. */
    const tight = (b: Rect) =>
      40 * marks.filter((x) => cover(b, { ...x, y: x.y - RISE, h: RISE }) > 0).length;
    const inside = (b: Rect) =>
      b.x >= x0 + EDGE && b.y >= y0 + EDGE && b.x + w <= right - EDGE && b.y + b.h <= foot - EDGE;
    // It holds still, unless it would now cover what it must not, a card to be tapped (a hand that
    // has just been shown), or a mark that another place leaves clear. What only passes by does not
    // move it: the card under the finger, and a card or a mark on its way up or down.
    let least = Infinity;
    if (keep) {
      const up = [...rects(LIFTED), ...moving].map(local);
      const rest = busy.filter((x) => !up.some((u) => u.x === x.x && u.y === x.y));
      const b = { x: keep.left, y: keep.top, w, h: Math.min(h, keep.maxH ?? h) };
      if (inside(b) && clear(b, never) && clear(b, rest))
        least = hides(b, !settling && moving.length === 0);
      if (least === 0) return keep;
    }
    const cx = at.x + at.w / 2;
    const cy = at.y + at.h / 2;
    const range = (size: number, min: number, max: number) => {
      const out: number[] = [];
      for (let v = min + EDGE; v <= max - size - EDGE; v += STEP) out.push(v);
      out.push(max - size - EDGE);
      return out;
    };
    let pick: Spot | null = null;
    const look = (height: number, cost: (b: Rect) => number | null) => {
      for (const x of [at.x + at.w + GAP, at.x - w - GAP, cx - w / 2, ...range(w, x0, right)])
        for (const y of [
          at.y - height - GAP,
          at.y + at.h + GAP,
          cy - height / 2,
          // (Just clear of these: there may be no more room than that.)
          ...signs.flatMap((s) => [s.y - height, s.y + s.h]),
          ...hard.flatMap((s) => [s.y - height - 3, s.y + s.h + 3]),
          ...range(height, y0, foot),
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
            // (About no card, it moves aside for each: the board can be read behind the question.)
            soft.reduce((n, s) => n + (over ? 300 * +!clear(b, [s]) : 0.002 * cover(b, s)), 0) +
            extra;
          if (score < least) {
            least = score;
            pick = { left: x, top: y, ...(height < h ? { maxH: height } : {}) };
          }
        }
    };
    const heights = (shrinks ? [1, 0.9, 0.8, 0.7, 0.55] : [1]).map((k) =>
      k === 1 ? h : Math.max(Math.min(h, LEAST), Math.round(h * k)),
    );
    for (const height of heights) {
      look(height, (b) => (clear(b, never) && clear(b, busy) ? hides(b) + tight(b) : null));
      if (pick) break;
      // (Nowhere better than where it is.)
      if (least < Infinity) return keep!;
    }
    // Nowhere clear: over as little as can be of the cards, still never over the rest; lower when that
    // is much nearer.
    if (!pick)
      for (const height of heights)
        look(height, (b) =>
          clear(b, never) ? 0.05 * busy.reduce((n, x) => n + cover(b, x), 0) + (h - height) : null,
        );
    return pick ?? { left: x0 + (bounds.w - w) / 2, top: y0 + EDGE };
  };

export const besideSpot = finder(false);
export const centreSpot = finder(true);
/** A friend game's banner can stay for a whole turn: never over the midline, which says whose it is. */
export const bannerSpot: FindSpot = (c) => centreSpot({ ...c, hard: [...c.hard, c.at] });
/** The result: nothing on the board is left to tap, so it is in the middle, whatever is there. */
export const resultSpot: FindSpot = (c) =>
  centreSpot({ ...c, busy: [], soft: [], rects: () => [], keep: null });

/**
 * The mat's preview: over the opponent's side, at the end away from the card it shows, or from Watch's
 * open drawer. Where it would cover that card or what the player is asked, it is at the other end, or
 * under the midline.
 */
export function matDock(
  { hold, menu, plate }: MatRects,
  card: DOMRect | null,
  drawer = false,
  prompt: DOMRect | null = null,
): Rect {
  const w = 320;
  const right = !drawer && (!card || card.x + card.width / 2 < hold.x + hold.w / 2);
  const top = menu.y + menu.h + 4;
  const low = plate.y + plate.h + 4;
  const ends = [right, !right].filter((r) => !r || !drawer);
  const places = [
    { y: top, h: plate.y - 4 - top },
    { y: low, h: hold.y + hold.h - low },
  ].flatMap((v) => ends.map((r) => ({ x: r ? hold.x + hold.w - w : hold.x, w, ...v })));
  const hides = (r: Rect) =>
    [card, prompt].reduce(
      (n, b) => n + (b ? cover(r, { x: b.x, y: b.y, w: b.width, h: b.height }) : 0),
      0,
    );
  return places.reduce((a, b) => (hides(b) < hides(a) ? b : a));
}
