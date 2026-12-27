/**
 * Playmat mode's geometry (docs/superpowers/specs/2026-12-26-playmat-redesign-design.md): the playmat
 * over the whole window, with one bar between the two sides that asks, answers and ends the turn.
 *
 * Three shapes: `upright` (a tablet), `phone` (the same rows, tighter, with a bar two lines high) and
 * `wide` (a tablet on its side, a computer). In all three the opponent's side is yours turned round,
 * their back row and both hands run off the window's edge, and a card is as big as the window allows.
 */
import { computeLayout, r, RATIO, type Layout, type Rect, type SideRects } from './layout.ts';

export type MatShape = 'upright' | 'phone' | 'wide';
interface Size {
  w: number;
  h: number;
}

export interface MatRects {
  shape: MatShape;
  /** The window without the status bar and the home indicator. */
  page: Rect;
  /** The bar between the two sides: whose turn, the question, its buttons. */
  bar: Rect;
  /** The three dots, at the bar's right end. */
  menu: Rect;
  /** What cards are laid out in (a search, a trash): down to the bar, over the opponent's side. */
  tray: Rect;
  /** The full-size card. */
  hold: Rect;
  /** The cards of your hand, and of theirs. */
  hand: Size;
  oppHand: Size;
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

/** Smaller than this and a card cannot be read or tapped: the phone is asked to stand upright. */
export const MAT_MIN_W = 52;
const TOUCH = 44;
export const BAR_H = 52;
const PHONE_BAR_H = 84;
/** Room round the cards of a Character area. */
const PAD = 6;

const size = (h: number): Size => ({ w: Math.round(h / RATIO), h: Math.round(h) });
/** `rect` as the player across the table has it. */
const across = (a: Rect, W: number, y: number): Rect => ({ ...a, x: W - a.x - a.w, y });

/** Where `n` things of `w` sit from `x0`, `g` apart. */
const five = (area: Rect, c: Size): Rect[] => {
  const g = (area.w - 2 * PAD - 5 * c.w) / 4;
  return Array.from({ length: 5 }, (_, i) =>
    r(area.x + PAD + i * (c.w + g), area.y + (area.h - c.h) / 2, c.w, c.h),
  );
};

interface Rows {
  shape: MatShape;
  c: Size;
  m: number;
  /** Tops, on the window. */
  oppBack: number;
  oppLeader: number;
  oppArea: number;
  bar: number;
  barH: number;
  myArea: number;
  myLeader: number;
  myBack: number;
  hand: number;
  areaH: number;
  handCard: Size;
  oppHandCard: Size;
  /** How much of their hand shows. */
  oppPeek: number;
}

function finish(W: number, H: number, safe: Safe, at: Rows): Layout {
  const { c, m, shape } = at;
  const base = computeLayout(Math.max(W, 1280), Math.max(H, 720));
  const page = r(safe.left, safe.top, W - safe.left - safe.right, H - safe.top - safe.bottom);
  const wide = shape === 'wide';
  const left = page.x + m;
  const right = page.x + page.w - m;
  const axis = Math.round(page.x + page.w / 2);
  // On a very wide window the two ends stay near the middle.
  const reach = wide ? Math.min((right - left) / 2, 4.8 * c.h) : (right - left) / 2;
  const x0 = Math.round(axis - reach);
  const x1 = Math.round(axis + reach);
  const lying: Size = { w: c.h, h: c.w };
  const areaW = wide
    ? Math.min(5 * c.h + 72, x1 - x0 - 2 * (lying.w + 12))
    : Math.round(right - left);
  const area = (y: number) => r(axis - areaW / 2, y, areaW, at.areaH);

  const gap = shape === 'phone' ? Math.max(4, (x1 - x0 - 5 * c.w) / 4) : wide ? 14 : 20;
  const leader = r(axis - c.w / 2, at.myLeader, c.w, c.h);
  const deckX = wide ? x1 - 2 * c.w - 12 : x1 - c.w;
  const stageX =
    shape === 'phone'
      ? leader.x + c.w + gap
      : wide
        ? leader.x + c.w + 24
        : (leader.x + c.w + deckX) / 2 - c.w / 2;
  const back = wide ? at.myLeader : at.myBack;
  const donX = x0 + c.w + (shape === 'phone' ? 6 : wide ? 14 : 24);
  // (Beside the Leader: room for it rested, with DON!! under it, so that no count is covered.)
  const donEnd = wide
    ? leader.x - Math.max(22, Math.round(c.h * 0.32))
    : x1 - c.w - (shape === 'phone' ? 6 : 24);
  const myArea = area(at.myArea);
  // Upright, Life is a little lower than the Leader, so that it reads as a stack beside it.
  const lifeY = wide ? at.myArea : at.myLeader + (shape === 'phone' ? 4 : 8);
  const me: SideRects = {
    donDeck: r(x0, back, c.w, c.h),
    cost: r(donX, back, donEnd - donX, c.h),
    life: r(x0, lifeY, lying.w, c.h),
    leader,
    stage: r(stageX, at.myLeader, c.w, c.h),
    deck: r(deckX, at.myLeader, c.w, c.h),
    trash: r(x1 - c.w, back, c.w, c.h),
    chars: five(myArea, c),
    charArea: myArea,
    lifeCard: lying,
  };
  const oppArea = area(at.oppArea);
  // The window's own middle need not be the page's: a notch at one side moves both.
  const mirror = 2 * axis;
  const oppBack = wide ? at.oppLeader : at.oppBack;
  const oppLifeY = wide ? at.oppArea + at.areaH - c.h : at.oppLeader - (lifeY - at.myLeader);
  const opp: SideRects = {
    donDeck: across(me.donDeck, mirror, oppBack),
    cost: across(me.cost, mirror, oppBack),
    life: across(me.life, mirror, oppLifeY),
    leader: across(leader, mirror, at.oppLeader),
    stage: across(me.stage, mirror, at.oppLeader),
    deck: across(me.deck, mirror, at.oppLeader),
    trash: across(me.trash, mirror, oppBack),
    chars: five(oppArea, c),
    charArea: oppArea,
    lifeCard: lying,
  };

  const bar = r(x0, at.bar, x1 - x0, at.barH);
  // The dots are 44 px wide to the finger and 4 to the eye, so they end a little past the bar.
  const menuX = Math.min(x1 + Math.min(12, m), page.x + page.w) - TOUCH;
  const menu = r(menuX, at.bar + (at.barH === BAR_H ? 4 : -2), TOUCH, TOUCH);
  const trayTop = page.y + (shape === 'phone' ? 4 : 12);
  const handSpan = wide
    ? Math.min(right - left, Math.max(at.handCard.w * 6, 2 * (axis - donX)))
    : right - left;
  const hold = r(page.x + m, page.y + m, page.w - 2 * m, page.h - 2 * m);
  const handY = at.hand;
  return {
    ...base,
    W,
    H,
    pageH: H,
    boardW: W,
    supported: true,
    arrangement: 'playmat',
    density: c.w >= 100 ? 'roomy' : 'compact',
    stacked: false,
    peek: true,
    short: false,
    tagGutter: 0,
    card: c,
    slot: c.w,
    token: c,
    gap,
    margin: m,
    axis,
    oppId: r(axis - 1, page.y, 2, 2),
    oppHand: r(axis - handSpan / 2, page.y, handSpan, at.oppPeek),
    opp,
    me,
    mid: bar,
    midCentre: bar,
    hand: r(axis - handSpan / 2, handY, handSpan, Math.max(1, H - handY)),
    mulligan: { card: size(Math.min(at.areaH * 1.2, at.bar - page.y - 24)), y: at.myArea },
    rail: { ...base.rail, x: W, y: 0, w: 0, h: H, stacked: false },
    dock: hold,
    mat: {
      shape,
      page,
      bar,
      menu,
      tray: r(left, trayTop, right - left, at.bar - trayTop - (shape === 'phone' ? 6 : 8)),
      hold,
      hand: at.handCard,
      oppHand: at.oppHandCard,
    },
  };
}

function wide(W: number, H: number, safe: Safe): Layout | null {
  const m = W < 1000 ? 10 : 16;
  const pw = W - safe.left - safe.right;
  const ph = H - safe.top - safe.bottom;
  // 5 cards upright, both Life stacks and the space between them.
  const h = Math.floor(Math.min((ph - 108) / 4.6, (pw - 2 * m - 24 - 2 * PAD - 32) / 5.58));
  const c = size(h);
  if (c.w < MAT_MIN_W) return null;
  const spare = Math.max(0, ph - 108 - 4.6 * h) / 6;
  const oppLeader = safe.top + 0.18 * h + 8 + spare;
  const oppArea = oppLeader + h + 8 + spare;
  const bar = oppArea + h + 8 + 4 + spare / 2;
  const myArea = bar + BAR_H + 4 + spare / 2;
  const myLeader = myArea + h + 8 + 8 + spare;
  const hand = myLeader + h + 8 + spare;
  return finish(W, H, safe, {
    shape: 'wide',
    c,
    m,
    oppBack: Math.round(oppLeader),
    oppLeader: Math.round(oppLeader),
    oppArea: Math.round(oppArea),
    bar: Math.round(bar),
    barH: BAR_H,
    myArea: Math.round(myArea),
    myLeader: Math.round(myLeader),
    myBack: Math.round(myLeader),
    hand: Math.round(hand),
    areaH: c.h + 8,
    handCard: c,
    oppHandCard: c,
    oppPeek: Math.round(0.16 * h),
  });
}

function upright(W: number, H: number, safe: Safe): Layout | null {
  const m = 12;
  const pw = W - safe.left - safe.right;
  const ph = H - safe.top - safe.bottom;
  // The gaps of the 1431 px high drawing, closer together on a lower one.
  const k = Math.min(1, Math.max(0.55, ph / 1431));
  const gaps = 208 * k;
  const h = Math.floor(
    Math.min((ph - BAR_H - gaps) / 5.347, ((pw - 2 * m - 2 * PAD - 4 * 8) / 5) * RATIO),
  );
  const c = size(h);
  if (c.w < MAT_MIN_W) return null;
  const spare = Math.max(0, ph - BAR_H - gaps - 5.347 * h);
  const [far, near, by] = [43 * k + spare / 6, 27 * k + spare / 6, 12 * k + spare / 12];
  const pad = 12 * k;
  const oppLeader = safe.top + 0.347 * h + far;
  const oppArea = oppLeader + h + near;
  const bar = oppArea + h + pad + by;
  const myArea = bar + BAR_H + by;
  const myLeader = myArea + h + pad + near;
  const myBack = myLeader + h + far;
  return finish(W, H, safe, {
    shape: 'upright',
    c,
    m,
    oppBack: Math.round(safe.top - 0.653 * h),
    oppLeader: Math.round(oppLeader),
    oppArea: Math.round(oppArea),
    bar: Math.round(bar),
    barH: BAR_H,
    myArea: Math.round(myArea),
    myLeader: Math.round(myLeader),
    myBack: Math.round(myBack),
    hand: Math.round(myBack + 0.55 * h),
    areaH: Math.round(c.h + pad),
    handCard: c,
    oppHandCard: c,
    oppPeek: Math.round(0.28 * h),
  });
}

function phone(W: number, H: number, safe: Safe): Layout | null {
  const m = 8;
  const pw = W - safe.left - safe.right;
  const ph = H - safe.top - safe.bottom;
  const h = Math.floor(
    Math.min((ph - PHONE_BAR_H - 48) / 5.44, ((pw - 2 * m - 4 * 4) / 5) * RATIO),
  );
  const c = size(h);
  if (c.w < MAT_MIN_W) return null;
  const spare = Math.max(0, ph - PHONE_BAR_H - 48 - 5.44 * h) / 6;
  const g = 8 + spare;
  const pad = 6;
  const oppLeader = safe.top + 0.3 * h + g;
  const oppArea = oppLeader + h + g;
  const bar = oppArea + h + pad + g / 2;
  const myArea = bar + PHONE_BAR_H + g / 2 - 2;
  const myLeader = myArea + h + pad + g;
  const myBack = myLeader + h + g;
  const handCard = size(h * 1.12);
  return finish(W, H, safe, {
    shape: 'phone',
    c,
    m,
    oppBack: Math.round(safe.top - 0.7 * h),
    oppLeader: Math.round(oppLeader),
    oppArea: Math.round(oppArea),
    bar: Math.round(bar),
    barH: PHONE_BAR_H,
    myArea: Math.round(myArea),
    myLeader: Math.round(myLeader),
    myBack: Math.round(myBack),
    // On a tall phone more of the hand shows, and less of the row behind it is covered.
    hand: Math.round(H - safe.bottom - Math.min(h, 0.56 * h + spare)),
    areaH: c.h + pad,
    handCard,
    oppHandCard: size(h * 0.8),
    oppPeek: Math.round(0.3 * h),
  });
}

/** The mat for a `W` × `H` window whose insets are `safe`, or null where its cards are too small. */
export function computeMat(W: number, H: number, safe: Safe = NO_INSETS): Layout | null {
  if (W > H) return wide(W, H, safe);
  return W < 600 ? phone(W, H, safe) : upright(W, H, safe);
}

/** Playmat mode's layout: the mat, or the normal one with `matFallback` set, so the menu can say why. */
export function layoutOnMat(W: number, H: number, safe?: Safe): Layout {
  return computeMat(W, H, safe) ?? { ...computeLayout(W, H), matFallback: true };
}

/**
 * Where a row of Characters stands: in the middle of its area and close enough to fit. A rested card
 * is as wide as a card is high, so when the row is full the rested ones are drawn smaller, never
 * smaller than a column.
 */
export function charRow(area: Rect, c: Size, rested: readonly boolean[]): (Rect & { k: number })[] {
  const n = rested.length;
  if (n === 0) return [];
  const lying = rested.filter(Boolean).length;
  const room = area.w - 2 * PAD;
  const least = 4;
  const free = room - (n - 1) * least - (n - lying) * c.w;
  const k = lying ? Math.min(1, Math.max(c.w / c.h, free / (lying * c.h))) : 1;
  const widths = rested.map((x) => (x ? c.h * k : c.w));
  const sum = widths.reduce((a, b) => a + b, 0);
  const g = n > 1 ? Math.min(c.w * 0.36, (room - sum) / (n - 1)) : 0;
  let x = area.x + area.w / 2 - (sum + (n - 1) * g) / 2;
  return widths.map((w, i) => {
    const h = rested[i] ? c.w * k : c.h;
    const out = { x, y: area.y + (area.h - h) / 2, w, h, k: rested[i] ? k : 1 };
    x += w + g;
    return out;
  });
}

export interface FanCard {
  x: number;
  y: number;
  /** Degrees. */
  turn: number;
}
/** A hand: `n` cards fanned over `span`, their tops at `y` or a little lower towards the ends. */
export function fan(n: number, span: Rect, c: Size): FanCard[] {
  if (n === 0) return [];
  const step = n > 1 ? Math.min(c.w * 0.77, (span.w - c.w) / (n - 1)) : 0;
  const angle = n > 1 ? Math.min(1.6, 8 / (n - 1)) : 0;
  const x0 = span.x + span.w / 2 - ((n - 1) * step + c.w) / 2;
  return Array.from({ length: n }, (_, i) => {
    const d = i - (n - 1) / 2;
    return {
      x: x0 + i * step,
      y: span.y + (n > 1 ? (d / ((n - 1) / 2)) ** 2 * c.h * 0.045 : 0),
      turn: d * angle,
    };
  });
}

/** Both fans of DON!!: the active ones from the left, the rested ones to the right. */
export function donFans(
  area: Rect,
  c: Size,
  active: number,
  rested: number,
): { active: number[]; rested: number[] } {
  const strips = Math.max(0, active - 1) + Math.max(0, rested - 1);
  const need = (active ? c.w : 0) + (rested ? c.h : 0) + (active && rested ? 8 : 0);
  const step = Math.min(c.w * 0.15, strips ? Math.max(1, (area.w - need) / strips) : 0);
  const end = area.x + area.w - (rested ? c.h : 0);
  return {
    active: Array.from({ length: active }, (_, i) => area.x + i * step),
    rested: Array.from({ length: rested }, (_, i) => end - (rested - 1 - i) * step),
  };
}
