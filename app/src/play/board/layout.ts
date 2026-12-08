/**
 * Board geometry (board.md §2–§3, §6). Two arrangements:
 *
 * - `playmat` (M11, the default): the official playsheet's zones. Character area nearest the midline;
 *   Leader on the axis with Stage beside it and Deck at the right; Life a column at the left beside
 *   both rows; a short cost row along each player's edge with the DON!! deck at its left and Trash at
 *   its right. The hand peeks from the bottom edge and a card slides up on hover or focus. Each slot
 *   has a gutter to its right for the tags that sit beside a card (nothing is drawn on a full card).
 *   Ported from `WF.playmat()` in docs/design/wireframes/wf.js.
 * - `rows` (revision 2): everything in one Leader row. Used where the playmat cannot keep cards at
 *   76 px or wider (short or narrow windows, §6.3), so that is a mode change, never a shrink.
 *
 * At 1280×720 and 1920×1080 `computeLayout` reproduces the tables in board.md §3.1 and §3.2
 * (`app/test/layout.test.ts`).
 */
export interface Rect {
  x: number;
  y: number;
  w: number;
  h: number;
}

export interface SideRects {
  donDeck: Rect;
  cost: Rect;
  life: Rect;
  leader: Rect;
  stage: Rect;
  deck: Rect;
  trash: Rect;
  chars: Rect[];
  /** Playmat: the outline round the five Character slots. */
  charArea?: Rect;
  /** Playmat: the card size of this side's DON!! deck and Trash (the opponent's are smaller). */
  pile?: { w: number; h: number };
}

export interface RailRects {
  x: number;
  /** Top of the rail: 0 beside the board; the board's height when stacked below it (§6.4). */
  y: number;
  w: number;
  h: number;
  /** A tablet in portrait: the rail sits below the board, its log and decision side by side. */
  stacked: boolean;
  /** Width of the log and coach column: the rail's width, or its left part when stacked. */
  logW: number;
  /** Width of the decision panel: the rail's width, or its right part when stacked. */
  decW: number;
  head: number;
  notice: number;
  /** Decision panel: top and header / body / footer heights, normal and tall (§3.9). */
  decision: { top: number; parts: [number, number, number] };
  tall: { top: number; parts: [number, number, number] };
  /** Log ticker shown above the tall panel; 0 when the tall panel rises right under the notice. */
  ticker: number;
}

export interface Layout {
  W: number;
  /** The board's height: the window's, or less when the rail is stacked below the board. */
  H: number;
  /** The window's height. */
  pageH: number;
  supported: boolean;
  arrangement: 'playmat' | 'rows';
  /** Playmat: the width beside each slot kept for a card's tags. */
  tagGutter: number;
  density: 'compact' | 'roomy';
  /** The hand peeks at 60%: always in the playmat arrangement, and in short rows windows (§6.3). */
  peek: boolean;
  /** A short window (the rows arrangement's compact-height profile): no room for the coach. */
  short: boolean;
  card: { w: number; h: number };
  slot: number;
  token: { w: number; h: number };
  gap: number;
  margin: number;
  axis: number;
  boardW: number;
  stacked: boolean;
  costLabelW: number;
  oppId: Rect;
  oppHand: Rect;
  opp: SideRects;
  me: SideRects;
  mid: Rect;
  midCentre: Rect;
  hand: Rect;
  /** Mulligan fan over your empty Character row (§3.14). */
  mulligan: { card: { w: number; h: number }; y: number };
  rail: RailRects;
  dock: Rect;
  dockAlt: Rect;
}

const RATIO = 88 / 63;
export const MIN_CARD_W = 76;

interface Profile {
  strip: number;
  g: number;
  gH: number;
  mid: number;
  bottom: number;
  margin: number;
  roomy: boolean;
  peek: boolean;
  rails: number[];
}

function profile(W: number, H: number): Profile {
  if (W >= 1600 && H >= 900)
    return {
      strip: 48,
      g: 12,
      gH: 16,
      mid: 56,
      bottom: 12,
      margin: 24,
      roomy: true,
      peek: false,
      rails: [400],
    };
  if (H < 650)
    return {
      strip: 28,
      g: 6,
      gH: 8,
      mid: 36,
      bottom: 0,
      margin: 16,
      roomy: false,
      peek: true,
      rails: [320, 280, 264],
    };
  if (W < 1280) {
    const low = H < 720;
    return {
      strip: low ? 28 : 32,
      g: 8,
      gH: low ? 10 : 12,
      mid: 44,
      bottom: low ? 6 : 8,
      margin: 12,
      roomy: false,
      peek: false,
      rails: [320, 280, 264],
    };
  }
  return {
    strip: 32,
    g: 8,
    gH: 12,
    mid: 40,
    bottom: 8,
    margin: 16,
    roomy: false,
    peek: false,
    rails: [320, 280, 264],
  };
}

const r = (x: number, y: number, w: number, h: number): Rect => ({
  x: Math.round(x),
  y: Math.round(y),
  w: Math.round(w),
  h: Math.round(h),
});

/** Revision 2's single Leader row (board.md §6.3): the arrangement for short and narrow windows. */
export function computeRows(W: number, H: number, rails?: number[]): Layout {
  const p0 = profile(W, H);
  const p = rails ? { ...p0, rails } : p0;
  const handFactor = p.peek ? 0.6 : 1;
  const fixed = p.strip + 5 * p.g + p.gH + p.mid + p.bottom;
  let h = Math.floor((H - fixed) / (4 + handFactor));
  let w: number;
  if (p.roomy) {
    w = Math.floor(h / RATIO);
    h = Math.round(w * RATIO);
  } else {
    w = Math.round(h / RATIO);
  }
  const g2 = 2 * p.g;
  type Fit = { rail: number; ca: number; stacked: boolean; axis: number };
  // Horizontal fit: rail width, then cost-area width, then stacked Deck and Trash (§6.1).
  // Each step keeps the previous ones: narrow the rail fully, then the cost area, then stack.
  const fitFor = (h: number, w: number, rails: number[]): Fit | null => {
    const dd = Math.round(0.72 * w);
    const last = rails.at(-1)!;
    const steps = [
      ...rails.map((rail) => ({ rail, caF: 2.2, stacked: false })),
      { rail: last, caF: 1.9, stacked: false },
      { rail: last, caF: 1.9, stacked: true },
    ];
    for (const { rail, caF, stacked } of steps) {
      const boardW = W - rail;
      const ca = Math.round(caF * w);
      const deckTrashW = stacked ? w : 2 * w + p.g;
      const leftNeed = h / 2 + g2 + h + g2 + ca + p.g + dd + p.margin;
      const rightNeed = h / 2 + g2 + h + g2 + deckTrashW + p.margin;
      const charHalf = 2.5 * h + 2 * p.g + p.margin;
      const lo = Math.max(leftNeed, charHalf);
      const hi = boardW - Math.max(rightNeed, charHalf);
      if (lo <= hi)
        return { rail, ca, stacked, axis: Math.round(Math.min(Math.max(boardW / 2, lo), hi)) };
    }
    return null;
  };
  const widthOf = (h: number) => Math.round(h / RATIO);
  // At 1280 px and wider, a taller window grows the cards, and the board would take the rail's
  // width (1280×800 gave a 280 px rail and no coach, which needs 320). There, the full rail wins:
  // the cards shrink back, no smaller than at 720 px tall, before the rail narrows.
  if (!p.roomy && !p.peek && W >= 1280 && H > 720) {
    const floor = Math.floor((720 - fixed) / (4 + handFactor));
    while (h > floor && fitFor(h, w, p.rails)?.rail !== p.rails[0]) {
      h -= 1;
      w = widthOf(h);
    }
  }
  // A window taller than it is wide (a tablet in portrait) would grow the cards past the width:
  // they shrink back until the row fits, no smaller than the minimum (owner, 2026-12-07, iPad).
  if (fitFor(h, w, p.rails) === null)
    while (widthOf(h - 1) >= MIN_CARD_W && fitFor(h, w, p.rails) === null) {
      h -= 1;
      w = widthOf(h);
    }
  const dd = Math.round(0.72 * w);
  const fit: Fit | null = fitFor(h, w, p.rails);
  const supported = fit !== null && w >= MIN_CARD_W;
  const f = fit ?? {
    rail: p.rails.at(-1)!,
    ca: Math.round(1.9 * w),
    stacked: true,
    axis: (W - 264) / 2,
  };
  const boardW = W - f.rail;
  const axis = f.axis;

  let y = 0;
  const yStrip = y;
  y += p.strip + p.g;
  const yOppL = y;
  y += h + p.g;
  const yOppC = y;
  y += h + p.g;
  const yMid = y;
  y += p.mid + p.g;
  const yMyC = y;
  y += h + p.g;
  const yMyL = y;
  y += h + p.gH;
  const yHand = y;

  const side = (yy: number, yc: number): SideRects => {
    const lx = axis - h / 2;
    const lifeX = lx - g2 - h;
    const caX = lifeX - g2 - f.ca;
    const ddX = caX - p.g - dd;
    const ddH = Math.round(dd * RATIO);
    let deck: Rect;
    let trash: Rect;
    if (!f.stacked) {
      const trX = boardW - p.margin - w;
      trash = r(trX, yy, w, h);
      deck = r(trX - p.g - w, yy, w, h);
    } else {
      const half = Math.floor((h - p.g) / 2);
      const x = boardW - p.margin - w;
      deck = r(x, yy, w, half);
      trash = r(x, yy + half + p.g, w, half);
    }
    const pitch = h + p.g;
    return {
      donDeck: r(ddX, yy + (h - ddH) / 2 - 8, dd, ddH + 16),
      cost: r(caX, yy, f.ca, h),
      life: r(lifeX, yy, h, h),
      leader: r(lx, yy, h, h),
      stage: r(lx + h + g2, yy, h, h),
      deck,
      trash,
      chars: [-2, -1, 0, 1, 2].map((k) => r(axis + k * pitch - h / 2, yc, h, h)),
    };
  };

  const turnW = Math.min(520, boardW - 2 * p.margin - 2 * 200);
  const handH = p.peek ? Math.round(h * 0.6) : h;

  // Rail (§3.1, §3.9, §6.2, §6.3).
  const railHead = p.roomy ? 56 : 44;
  const notice = f.rail >= 320 ? 32 : 46;
  // Tablet rails get an 80 px footer, so two-line labels and their sub-labels fit (UX-V12).
  const parts: [number, number, number] = p.roomy
    ? [44, 220, 72]
    : f.rail < 320
      ? [36, 148, 80]
      : [36, 148, 64];
  const decH = parts[0] + parts[1] + parts[2];
  const narrowOrShort = f.rail < 320 || p.peek;
  const tallTop = p.roomy ? 216 : narrowOrShort ? railHead + notice : 200;
  const tallParts: [number, number, number] = [
    parts[0],
    H - tallTop - parts[0] - parts[2],
    parts[2],
  ];

  const dockW = p.roomy ? 480 : f.rail < 320 ? 360 : 400;
  const dockH = p.roomy ? 644 : Math.min(384, H - decH - railHead - notice - 8);
  const mulW = Math.round(w * 1.15);
  const mulH = Math.round(h * 1.15);
  let mulY = yMyC + (h - mulH) / 2;
  if (mulY + mulH > yMyL - 4) mulY = yMyL - 4 - mulH;

  return {
    W,
    H,
    pageH: H,
    supported,
    arrangement: 'rows',
    tagGutter: 0,
    density: p.roomy ? 'roomy' : 'compact',
    peek: p.peek,
    short: p.peek,
    card: { w, h },
    slot: h,
    token: { w: Math.round(w * 0.29), h: Math.round(w * 0.29 * RATIO) },
    gap: p.g,
    margin: p.margin,
    axis,
    boardW,
    stacked: f.stacked,
    costLabelW: p.roomy ? 84 : 58,
    oppId: r(p.margin, yStrip, axis - 2.5 * w - 2 * p.margin, p.strip),
    oppHand: r(axis - 2.5 * w, yStrip, 5 * w, p.strip),
    opp: side(yOppL, yOppC),
    me: side(yMyL, yMyC),
    mid: r(p.margin, yMid, boardW - 2 * p.margin, p.mid),
    midCentre: r(axis - turnW / 2, yMid, turnW, p.mid),
    hand: r(p.margin, yHand, boardW - 2 * p.margin, handH),
    mulligan: { card: { w: mulW, h: mulH }, y: Math.round(mulY) },
    rail: {
      x: boardW,
      y: 0,
      w: f.rail,
      h: H,
      stacked: false,
      logW: f.rail,
      decW: f.rail,
      head: railHead,
      notice,
      decision: { top: H - decH, parts },
      tall: { top: tallTop, parts: tallParts },
      ticker: narrowOrShort ? 0 : tallTop - railHead - notice,
    },
    dock: r(W - dockW - 8, railHead + notice + 4, dockW, dockH),
    dockAlt: r(p.margin, p.strip + p.g, dockW, dockH),
  };
}

/**
 * The playmat arrangement over `base`'s rail (board.md §1, §3.1, §3.2), or null where it cannot keep
 * cards at `MIN_CARD_W`: the vertical budget is four card rows, two cost rows of 0.4 cards and a hand
 * peeking at 0.6, and the Character area with its tag gutters must fit between the side columns.
 */
/** How much of a hand card shows above the bottom edge in the playmat arrangement. */
export const PLAYMAT_HAND_PEEK = 0.3;

function computePlaymat(base: Layout): Layout | null {
  const { H, boardW } = base;
  const roomy = base.density === 'roomy';
  const P = roomy
    ? { strip: 40, g: 10, gH: 10, mid: 52, bottom: 8, margin: 24, gutters: [44, 30, 16] }
    : { strip: 28, g: 6, gH: 6, mid: 36, bottom: 3, margin: 16, gutters: [30, 16, 0] };
  // The opponent's cost row is short (their DON!! cards are full width, tucked under its top edge);
  // this player's is a full card high, so DON!! cards are the size of every other card. The hand
  // peeks at 0.3 (owner, 2026-12-02).
  const E = 0.4;
  const HF = PLAYMAT_HAND_PEEK;
  const g = P.g;
  const fixed = P.strip + 7 * g + P.gH + P.mid + P.bottom;
  const total = (h: number) => fixed + 5 * h + Math.round(E * h) + Math.round(HF * h);
  const fitsAcross = (w: number, h: number, tg: number) =>
    4 * (h + g + tg) + h + tg + 6 <= boardW - 2 * (P.margin + w + 8 + g);
  // The biggest card that fits with a gutter of at least 16 px; without one only if nothing else fits.
  const w0 = Math.round(Math.floor((H - fixed) / (5 + HF + E)) / RATIO);
  let w = 0;
  let tg = -1;
  for (const allowed of [P.gutters.filter((t) => t >= 16), P.gutters]) {
    for (w = w0; w >= MIN_CARD_W; w--) {
      const h = Math.round(w * RATIO);
      if (total(h) > H) continue;
      tg = allowed.find((t) => fitsAcross(w, h, t)) ?? -1;
      if (tg >= 0) break;
    }
    if (tg >= 0) break;
  }
  if (w < MIN_CARD_W || tg < 0) return null;
  const h = Math.round(w * RATIO);
  const e = Math.round(E * h);
  const handH = Math.round(HF * h);
  const axis = Math.round(boardW / 2);
  let y = 0;
  const yStrip = y;
  y += P.strip + g;
  const yOppE = y;
  y += e + g;
  const yOppL = y;
  y += h + g;
  const yOppC = y;
  y += h + g;
  const yMid = y;
  y += P.mid + g;
  const yMyC = y;
  y += h + g;
  const yMyL = y;
  y += h + g;
  const yMyE = y;
  y += h + P.gH;
  const yHand = y;
  const colW = w + 8;
  const leftX = P.margin;
  const rightX = boardW - P.margin - colW;
  const inner0 = leftX + colW + g;
  const inner1 = rightX - g;
  const lx = axis - h / 2;
  const pitch = h + g + tg;
  // The opponent has no hand band: their DON!! deck and Trash fit beside their strip, smaller.
  const oppPileH = P.strip + g + e;
  const oppPile = { w: Math.round(oppPileH / RATIO), h: oppPileH };
  const side = (mine: boolean): SideRects => {
    const yL = mine ? yMyL : yOppL;
    const yC = mine ? yMyC : yOppC;
    const yE = mine ? yMyE : yOppE;
    const pile = mine ? { w, h } : oppPile;
    const pileY = mine ? yE : 0;
    return {
      donDeck: r(leftX + (colW - pile.w) / 2, pileY, pile.w, pile.h),
      cost: r(inner0, yE, inner1 - inner0, mine ? h : e),
      life: r(leftX, mine ? yC : yL, colW, 2 * h + g),
      leader: r(lx, yL, h, h),
      stage: r(lx + pitch, yL, h, h),
      deck: r(rightX + (colW - w) / 2, yL, w, h),
      trash: r(rightX + (colW - pile.w) / 2, pileY, pile.w, pile.h),
      chars: [-2, -1, 0, 1, 2].map((k) => r(axis + k * pitch - h / 2, yC, h, h)),
      charArea: r(axis - 2 * pitch - h / 2 - 3, yC - 4, 4 * pitch + h + tg + 6, h + 8),
      pile,
    };
  };
  const turnW = Math.min(520, boardW - 2 * P.margin - 2 * 200);
  const mulW = Math.round(w * 1.15);
  const mulH = Math.round(h * 1.15);
  let mulY = yMyC + (h - mulH) / 2;
  if (mulY + mulH > yMyL - 4) mulY = yMyL - 4 - mulH;
  return {
    ...base,
    arrangement: 'playmat',
    tagGutter: tg,
    peek: true,
    card: { w, h },
    slot: h,
    token: { w, h },
    gap: g,
    margin: P.margin,
    axis,
    stacked: false,
    oppId: r(inner0, yStrip, axis - 1.5 * w - inner0 - g, P.strip),
    oppHand: r(axis - 1.5 * w, yStrip, inner1 - (axis - 1.5 * w) - 70, P.strip),
    opp: side(false),
    me: side(true),
    mid: r(P.margin, yMid, boardW - 2 * P.margin, P.mid),
    midCentre: r(axis - turnW / 2, yMid, turnW, P.mid),
    hand: r(inner0, yHand, inner1 - inner0, handH),
    mulligan: { card: { w: mulW, h: mulH }, y: Math.round(mulY) },
    dockAlt: r(P.margin, P.strip + g, base.dockAlt.w, base.dockAlt.h),
  };
}

/** The least height the stacked rail gets: header, notice and a decision panel whose defence fits. */
export const STACKED_RAIL_MIN = 500;

/**
 * A tablet in portrait (board.md §6.4, C14): the board across the whole width on top, at the size
 * its cards can take, and the rail below it with the log and coach on the left and the decision
 * panel on the right. Null when the board cannot keep the playmat at `MIN_CARD_W` there.
 */
export function computeStacked(W: number, H: number): Layout | null {
  const at = (bh: number) => {
    const base = computeRows(W, bh, [0]);
    return base.supported ? computePlaymat(base) : null;
  };
  const most = H - STACKED_RAIL_MIN;
  const first = at(most);
  if (!first) return null;
  // The width usually limits the cards: the board then takes only the height they need, and the
  // rail below it takes the rest.
  let bh = Math.min(most, first.hand.y + first.hand.h + 3);
  let L = at(bh);
  while ((!L || L.card.w < first.card.w) && bh < most) L = at(++bh);
  if (!L) return null;
  const R = H - bh;
  const decW = Math.max(320, Math.min(440, Math.round(W * 0.42)));
  const head = 44;
  const notice = 32;
  const top = head + notice;
  const parts: [number, number, number] = [36, R - top - 36 - 64, 64];
  return {
    ...L,
    pageH: H,
    rail: {
      x: 0,
      y: bh,
      w: W,
      h: R,
      stacked: true,
      logW: W - decW,
      decW,
      head,
      notice,
      decision: { top, parts },
      tall: { top, parts },
      ticker: 0,
    },
    dock: r(8, bh + top + 4, Math.min(400, W - decW - 16), Math.min(384, R - top - 8)),
  };
}

export function computeLayout(W: number, H: number): Layout {
  if (H > W && W < 1600) {
    const stacked = computeStacked(W, H);
    if (stacked) return stacked;
  }
  const base = computeRows(W, H);
  if (!base.supported) return base;
  return computePlaymat(base) ?? base;
}

const hits = (a: Rect, b: Rect) =>
  a.x < b.x + b.w && b.x < a.x + a.w && a.y < b.y + b.h && b.y < a.y + a.h;

/**
 * Where the preview dock (and the pinned inspector) opens (board.md §3.12, UX-V11). The default is
 * over the log, below the rail notice; while the decision panel is tall, or when that would cover
 * the focused element, it moves onto the board. On the board it avoids the attacker, the defender,
 * every lit card and the focused element, shrinking if no position is clear.
 */
export function placeDock(
  L: Layout,
  avoid: Rect[],
  tall: boolean,
  pinned = false,
  /** What the preview must never cover, even when nothing on the board is clear (see below). */
  must?: Rect[],
): Rect | null {
  // Stacked, the decision panel is beside the log, never over it: the dock keeps its place.
  if ((!tall || L.rail.stacked) && !avoid.some((a) => hits(a, L.dock))) return L.dock;
  // Never smaller than 80%, so the 63:88 art and the text keep their size (review M3-29).
  const sizes = [1, 0.9, 0.8].map((k) => ({
    w: Math.round(L.dock.w * k),
    h: Math.round(L.dock.h * k),
  }));
  for (const s of sizes) {
    for (let y = L.dockAlt.y; y + s.h <= L.H - 8; y += 8) {
      for (let x = L.dockAlt.x; x + s.w <= L.boardW - 8; x += 8) {
        const r = { x, y, w: s.w, h: s.h };
        if (!avoid.some((a) => hits(a, r))) return r;
      }
    }
  }
  // Nothing on the board is clear. Outside a tall decision the dock goes over the log, its
  // default home.
  if (!tall) return L.dock;
  // During a tall decision (a defence, a long choice, a lesson) the log is under the decision, so
  // the preview goes over the board and may cover cards the decision is not about: it never covers
  // the card it shows, the two cards of a battle, the card's own bar or what has focus (`must`).
  // Until 2026-12-05 a hover preview stayed closed here; the owner could not read a card while
  // defending without acting on it (DECISIONS 2026-12-05).
  if (must) {
    for (const s of sizes) {
      for (let y = L.dockAlt.y; y + s.h <= L.H - 8; y += 8) {
        for (let x = L.dockAlt.x; x + s.w <= L.boardW - 8; x += 8) {
          const r = { x, y, w: s.w, h: s.h };
          if (!must.some((a) => hits(a, r))) return r;
        }
      }
    }
  }
  return pinned || must ? L.dockAlt : null;
}
