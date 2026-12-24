/**
 * Playmat mode (spec 2026-12-22): the playmat over the whole window, with no rail. Its jobs move to
 * the mat's own pieces (`MatRects`): the midline plate, End turn, Rewind and the menu button.
 *
 * Sideways, height sets the card size, so your cost area and DON!! deck leave the bottom row for a
 * column at the left; the row they free makes every card bigger. Upright, everything lines up in five
 * columns, a card and its tags wide, and the whole hand shows.
 */
import {
  computeLayout,
  computeRows,
  MIN_CARD_W,
  PLAYMAT_HAND_PEEK,
  r,
  RATIO,
  type Layout,
  type Rect,
  type SideRects,
} from './layout.ts';

/** The mat's own pieces, in window coordinates. */
export interface MatRects {
  /** The window without the status bar and the home indicator: what floats stays in it. */
  page: Rect;
  /** The turn plate and the last move: the midline without its buttons. */
  plate: Rect;
  /** The last move, inside the plate. */
  last: Rect;
  endTurn: Rect;
  rewind: Rect;
  menu: Rect;
  /** Where a prompt with no card to sit beside floats: over the midline and the opponent's side. */
  centre: Rect;
  /** The bottom sheet: from just under the plate to the bottom edge, full width. */
  sheet: Rect;
  /** The full-size card view. */
  hold: Rect;
}

/** The screen's insets: status bar, home indicator, rounded corners. */
export interface Safe {
  top: number;
  right: number;
  bottom: number;
  left: number;
  /** The square at the top left that Safari's own ✕ takes in full screen (0: none). */
  corner?: number;
}

const NO_INSETS: Safe = { top: 0, right: 0, bottom: 0, left: 0 };

/** The menu button is square, and no button is lower than this. */
const TOUCH = 44;
/** Rewind's width. */
const REWIND_W = 88;
/** The room above your hand for its cards' marks (▶ Play), which are never over a card. */
const HAND_GAP = { compact: 20, roomy: 24 };
/** The least space under a hand that shows whole. */
const HAND_FOOT = 8;
/** The least width of the turn plate. */
const TURN_MIN = 320;
/** The least width of the last move's line. */
const LAST_W = 180;
/** The least gutter that still holds a card's tags; narrower only when nothing else fits. */
const TAG_MIN = 16;

const sizeOf = (h: number) => ({ w: Math.round(h / RATIO), h: Math.round(h) });
const heightOf = (w: number) => Math.round(w * RATIO);

/** The biggest card, then the widest gutter for its tags, that `fits`; null under `MIN_CARD_W`. */
function biggest(
  from: number,
  gutterMax: number,
  fits: (w: number, h: number, tg: number) => boolean,
): { w: number; h: number; tg: number } | null {
  for (const least of [TAG_MIN, 0])
    for (let w = from; w >= MIN_CARD_W; w--)
      for (let tg = gutterMax; tg >= least; tg--)
        if (fits(w, heightOf(w), tg)) return { w, h: heightOf(w), tg };
  return null;
}

/** What both arrangements share once their zones are placed: the mat's pieces and the rail's end. */
function finish(
  W: number,
  H: number,
  safe: Safe,
  base: Layout,
  zones: Pick<Layout, 'tagGutter' | 'peek' | 'card' | 'gap' | 'margin' | 'axis'> &
    Pick<Layout, 'oppId' | 'oppHand' | 'opp' | 'me' | 'hand' | 'restScale'>,
  at: {
    mid: Rect;
    midCentre: Rect;
    slot: number;
    mat: Pick<MatRects, 'plate' | 'last' | 'endTurn' | 'rewind' | 'menu'>;
  },
): Layout {
  const { axis, margin, opp, me, card } = zones;
  const { mid, mat } = at;
  const page = r(safe.left, safe.top, W - safe.left - safe.right, H - safe.top - safe.bottom);
  // The prompt is centred on the plate and as wide as the buttons at its ends allow.
  const half = Math.min(280, axis - mat.plate.x, mat.plate.x + mat.plate.w - axis);
  const top = opp.leader.y;
  const sheetY = mid.y + mid.h + 4;
  const hold = r(page.x + margin, page.y + margin, page.w - 2 * margin, page.h - 2 * margin);
  return {
    ...base,
    ...zones,
    supported: true,
    arrangement: 'playmat',
    slot: at.slot,
    token: card,
    boardW: W,
    stacked: false,
    mid,
    midCentre: at.midCentre,
    // The cards are already big: the opening hand is dealt over the Character slots at their size.
    mulligan: { card, y: me.chars[0]!.y },
    rail: { ...base.rail, x: W, y: 0, w: 0, h: 0, stacked: false },
    dock: hold,
    mat: {
      ...mat,
      page,
      centre: r(axis - half, top, 2 * half, mid.y + mid.h - top),
      sheet: r(page.x, sheetY, page.w, page.y + page.h - sheetY),
      hold,
    },
  };
}

/** The menu is at the left edge, or beside Safari's ✕. */
const menuX = (left: number, safe: Safe) => Math.max(left, (safe.corner ?? 0) + 4);

function sideways(W: number, H: number, safe: Safe): Layout | null {
  const base = computeRows(W, H);
  const roomy = base.density === 'roomy';
  const P = roomy
    ? { strip: 40, g: 10, mid: 52, bottom: 8, margin: 24, gutter: 44, endTurn: 200 }
    : { strip: 28, g: 6, mid: TOUCH, bottom: 3, margin: 12, gutter: 30, endTurn: 180 };
  const g = P.g;
  // Rows from the top: strip, their cost row, Leader, Characters, plate, your Characters, Leader,
  // and the hand's peek. The opponent keeps a thin cost row.
  const E = 0.4;
  const handGap = HAND_GAP[base.density];
  const fixed = P.strip + 6 * g + handGap + P.mid + P.bottom;
  const availH = H - safe.top - safe.bottom;
  const total = (h: number) =>
    fixed + 4 * h + Math.round(E * h) + Math.round(PLAYMAT_HAND_PEEK * h);
  const left = safe.left + P.margin;
  const right = W - safe.right - P.margin;
  const costMin = (w: number) => Math.round(1.2 * w);
  // The Leader's axis has room between your cost area at the left and, at the right, your Leader
  // row out to Rewind. Null when that leaves none.
  const axisFor = (w: number, h: number, tg: number): number | null => {
    const pitch = h + g + tg;
    const chars = 2 * pitch + h / 2 + 3;
    const lo = left + costMin(w) + g + chars;
    const row = pitch + h / 2 + tg + 2 * (g + w) + g + REWIND_W;
    const hi = right - Math.max(row, chars + tg);
    return lo <= hi ? Math.round(Math.min(Math.max((left + right) / 2, lo), hi)) : null;
  };
  const w0 = Math.floor((availH - fixed) / (4 + E + PLAYMAT_HAND_PEEK) / RATIO) + 1;
  const fit = biggest(w0, P.gutter, (w, h, tg) => total(h) <= availH && axisFor(w, h, tg) !== null);
  if (!fit) return null;
  const { w, h, tg } = fit;
  const axis = axisFor(w, h, tg)!;
  const pitch = h + g + tg;
  const e = Math.round(E * h);
  // Height the width would not let the cards use opens up round the plate.
  const spare = Math.floor((availH - total(h)) / 2);

  const yStrip = safe.top;
  const yOppE = yStrip + P.strip + g;
  const yOppL = yOppE + e + g;
  const yOppC = yOppL + h + g;
  const yMid = yOppC + h + g + spare;
  const yMyC = yMid + P.mid + g + spare;
  const yMyL = yMyC + h + g;
  const yHand = yMyL + h + handGap;

  const menu = r(menuX(left, safe), safe.top + 4, TOUCH, TOUCH);
  const areaX = axis - 2 * pitch - h / 2 - 3;
  const lifeCard = sizeOf(0.72 * h);
  const lifeW = lifeCard.w + 8;
  const colW = w + 8;
  // Their DON!! deck hangs from the strip into the cost row, as in the normal playmat.
  const oppDon = sizeOf(P.strip + g + e);
  const oppCostX = Math.max(menu.x + menu.w + g, areaX);
  const lx = axis - h / 2;

  const common = (dir: 1 | -1, yL: number, yC: number) => ({
    leader: r(lx, yL, h, h),
    stage: r(lx + dir * pitch, yL, h, h),
    chars: [-2, -1, 0, 1, 2].map((k) => r(axis + dir * k * pitch - h / 2, yC, h, h)),
    charArea: r(areaX, yC - 4, 4 * pitch + h + tg + 6, h + 8),
    pile: { w, h },
    lifeCard,
  });
  const deckX = lx + pitch + h + tg + g;
  const me: SideRects = {
    ...common(1, yMyL, yMyC),
    donDeck: r(left + 4, yMyL, w, h),
    cost: r(left, yMyC, areaX - g - left, h),
    life: r(left + colW + g, yMyL, lifeW, h),
    deck: r(deckX, yMyL, w, h),
    trash: r(deckX + w + g, yMyL, w, h),
    // Active cards stand over rested ones in the cost area, so both rows fit its height.
    don: { deck: { w, h }, token: sizeOf(0.45 * h) },
  };
  // Theirs is yours seen from across the table (D3, 2026-12-10): positions only.
  const oppStageX = lx - pitch;
  const opp: SideRects = {
    ...common(-1, yOppL, yOppC),
    donDeck: r(right - oppDon.w, yStrip, oppDon.w, oppDon.h),
    cost: r(oppCostX, yOppE, right - oppDon.w - g - oppCostX, e),
    life: r(right - lifeW, yOppL, lifeW, h),
    deck: r(oppStageX - g - w, yOppL, w, h),
    trash: r(oppStageX - 2 * (g + w), yOppL, w, h),
    don: { deck: oppDon, token: sizeOf(e - 6) },
  };

  const mid = r(left, yMid, right - left, P.mid);
  const endTurn = r(right - P.endTurn, yMid, P.endTurn, P.mid);
  const plate = r(left, yMid, endTurn.x - g - left, P.mid);
  // The turn plate gives way first, so the last move keeps room for a line of text.
  const turnHalf = Math.min(260, axis - g - LAST_W - left, plate.x + plate.w - axis);
  const idX = menu.x + menu.w + g;
  const oppHandX = axis - 1.5 * w;
  const handX = left + colW + g;
  return finish(
    W,
    H,
    safe,
    base,
    {
      tagGutter: tg,
      peek: true,
      card: { w, h },
      gap: g,
      margin: P.margin,
      axis,
      oppId: r(idX, yStrip, oppHandX - g - idX, P.strip),
      oppHand: r(oppHandX, yStrip, opp.donDeck.x - g - oppHandX, P.strip),
      opp,
      me,
      hand: r(handX, yHand, right - handX, Math.round(PLAYMAT_HAND_PEEK * h)),
    },
    {
      mid,
      midCentre: r(axis - turnHalf, yMid, 2 * turnHalf, P.mid),
      slot: h,
      mat: {
        plate,
        last: r(left, yMid, axis - turnHalf - g - left, P.mid),
        endTurn,
        rewind: r(right - REWIND_W, yMyL + (h - TOUCH) / 2, REWIND_W, TOUCH),
        menu,
      },
    },
  );
}

function upright(W: number, H: number, safe: Safe): Layout | null {
  const base = computeRows(W, H);
  // A tablet held upright is laid out 1024 wide and drawn smaller, and Safari then makes small text
  // a tenth larger: End turn's second line has room for that.
  const endW = W >= 1000 ? 216 : 180;
  const g = 6;
  // Their cost row reaches the left edge, so it is under Safari's ✕, not only beside it.
  const strip = Math.max(48, (safe.corner ?? 0) - safe.top - g + 2);
  const P = { strip, g, mid: 60, margin: 12, gutter: 44, endTurn: endW };
  // Rows from the top: strip, their thin cost row, Leader, Characters, plate, your Characters,
  // Leader, thin cost row, and the hand at its full height.
  const costH = (h: number) => Math.max(42, Math.round(0.27 * h));
  const handGap = HAND_GAP[base.density];
  const fixed = P.strip + 7 * g + handGap + P.mid;
  const availH = H - safe.top - Math.max(HAND_FOOT, safe.bottom);
  const total = (h: number) => fixed + 5 * h + 2 * costH(h);
  const left = safe.left + P.margin;
  const right = W - safe.right - P.margin;
  const gridW = (w: number, tg: number) => 5 * (w + g + tg) - g;
  const fit = biggest(
    Math.floor((availH - fixed) / 5 / RATIO) + 1,
    P.gutter,
    (w, h, tg) => total(h) <= availH && gridW(w, tg) <= right - left,
  );
  if (!fit) return null;
  const { w, h, tg } = fit;
  const pitch = w + g + tg;
  const c = costH(h);
  const gridX = Math.round((left + right - gridW(w, tg)) / 2);
  const gridR = gridX + gridW(w, tg);
  // Height the columns would not let the cards use opens up round the plate.
  const spare = Math.floor((availH - total(h)) / 2);

  const yStrip = safe.top;
  const yOppE = yStrip + P.strip + g;
  const yOppL = yOppE + c + g;
  const yOppC = yOppL + h + g;
  const yMid = yOppC + h + g + spare;
  const yMyC = yMid + P.mid + g + spare;
  const yMyL = yMyC + h + g;
  const yMyE = yMyL + h + g;
  const yHand = yMyE + c + handGap;

  const pile = sizeOf(c);
  // Wider than its cards, for the "DON!! deck" label and the count.
  const donW = Math.max(76, pile.w);
  const side = (mine: boolean): SideRects => {
    const yL = mine ? yMyL : yOppL;
    const yC = mine ? yMyC : yOppC;
    const yE = mine ? yMyE : yOppE;
    // Mirrored for the opponent, as sideways: yours reads left to right, theirs right to left.
    const cell = (k: number, y: number) => r(gridX + (mine ? k : 4 - k) * pitch, y, w, h);
    return {
      life: cell(0, yL),
      stage: cell(1, yL),
      leader: cell(2, yL),
      deck: cell(3, yL),
      trash: cell(4, yL),
      chars: [0, 1, 2, 3, 4].map((k) => cell(k, yC)),
      charArea: r(gridX - 3, yC - 4, gridW(w, tg) + 6, h + 8),
      donDeck: r(mine ? gridX : gridR - donW, yE, donW, c),
      cost: r(mine ? gridX + donW + g : gridX, yE, gridR - gridX - donW - g, c),
      pile: { w, h },
      don: { deck: pile, token: sizeOf(c - 6) },
      lifeCard: sizeOf(0.72 * h),
    };
  };
  const opp = side(false);
  const me = side(true);

  const axis = gridX + 2 * pitch + Math.round(w / 2);
  const button = (x: number, bw: number) => r(x, yMid + 6, bw, P.mid - 12);
  const rewind = button(left, REWIND_W);
  const endTurn = button(right - P.endTurn, P.endTurn);
  const plate = r(left + REWIND_W + g, yMid, endTurn.x - left - REWIND_W - 2 * g, P.mid);
  const turnHalf = Math.min(260, axis - plate.x, plate.x + plate.w - axis);
  // A phone's width: the turn plate would not fit between Rewind and End turn.
  if (turnHalf < TURN_MIN / 2) return null;
  const menu = r(menuX(left, safe), safe.top + 2, TOUCH, TOUCH);
  const idX = menu.x + menu.w + g;
  return finish(
    W,
    H,
    safe,
    base,
    {
      tagGutter: tg,
      peek: false,
      card: { w, h },
      gap: g,
      margin: P.margin,
      axis,
      // A column is narrower than a card is high, so a rested card is drawn to the column's width.
      // Its tags are below it, so it uses its own gutter too.
      restScale: Math.min(1, (pitch - g) / h),
      oppId: r(idX, yStrip, axis - g - idX, P.strip),
      oppHand: r(axis, yStrip, right - axis, P.strip),
      opp,
      me,
      hand: r(left, yHand, right - left, h),
    },
    {
      mid: r(left, yMid, right - left, P.mid),
      midCentre: r(axis - turnHalf, yMid, 2 * turnHalf, 34),
      slot: w,
      mat: {
        plate,
        // Under the turn plate: the row has no room beside it.
        last: r(axis - turnHalf, yMid + 34, 2 * turnHalf, P.mid - 34),
        endTurn,
        rewind,
        menu,
      },
    },
  );
}

/**
 * The mat for a `W` × `H` window whose insets are `safe`, or null where it cannot keep cards at
 * `MIN_CARD_W`; the normal layout is then used.
 */
export function computeMat(W: number, H: number, safe: Safe = NO_INSETS): Layout | null {
  return H > W ? upright(W, H, safe) : sideways(W, H, safe);
}

/** Playmat mode's layout: the mat, or the normal one with `matFallback` set, so the menu can say why. */
export function layoutOnMat(W: number, H: number, safe?: Safe): Layout {
  return computeMat(W, H, safe) ?? { ...computeLayout(W, H), matFallback: true };
}
