/**
 * From the face-off to a list and back: the side that stays glides to its new place with its rays, the
 * seam sweeps across with it. The list slides in over the deck that leaves, and slides off the deck
 * that comes back; nothing is faded over anything else. Only under `.fx`; without it the page simply changes.
 */
import { fxOn } from '../../art/effects.ts';

type Seat = 'mine' | 'theirs';
interface Was {
  changing: Seat | null;
  stage: DOMRect;
  /** What was on the page, by its mark. */
  parts: Map<string, { el: HTMLElement; box: DOMRect }>;
  sides: Partial<Record<Seat, { side: DOMRect; spot: DOMRect; words: DOMRect; font: number }>>;
}

const EASE = 'cubic-bezier(0.22, 0.9, 0.24, 1)';
const MS = 520;
const PARTS = '.fo-side, .fo-panel, .fo-play, .fo-foot';
const mark = (el: Element) => el.className.replace(/^fo-side /, '');
let ghosts: HTMLElement | null = null;
let running: Animation[] = [];

function sideOf(el: HTMLElement) {
  const name = el.querySelector<HTMLElement>('.fo-name')!;
  return {
    side: el.getBoundingClientRect(),
    spot: el.querySelector('.fo-spot')!.getBoundingClientRect(),
    words: el.querySelector('.fo-words')!.getBoundingClientRect(),
    font: parseFloat(getComputedStyle(name).fontSize),
  };
}

/** What is on the page now, before it changes. */
export function look(root: HTMLElement | null): Was | null {
  const stage = root?.querySelector<HTMLElement>('.fo-stage');
  if (!root || !stage || !fxOn()) return null;
  const was: Was = {
    changing: (root.dataset.changing as Seat | undefined) ?? null,
    stage: stage.getBoundingClientRect(),
    parts: new Map(),
    sides: {},
  };
  for (const el of stage.querySelectorAll<HTMLElement>(PARTS))
    was.parts.set(mark(el), { el, box: el.getBoundingClientRect() });
  for (const seat of ['mine', 'theirs'] as const) {
    const el = was.parts.get(seat)?.el;
    if (el) was.sides[seat] = sideOf(el);
  }
  return was;
}

/** The outline of a side: a plain box beside a list, cut on the slant beside the other deck. */
function outline(seat: Seat, changing: boolean, r: DOMRect, upright: boolean): [number, number][] {
  const s = changing ? 0 : (window.innerWidth * (upright ? 6 : 4)) / 100;
  const { left: l, right: R, top: t, bottom: b } = r;
  if (upright)
    return seat === 'mine'
      ? [[l, t], [R, t], [R, b - s], [l, b + s]] // prettier-ignore
      : [[l, t + s], [R, t - s], [R, b], [l, b]]; // prettier-ignore
  return seat === 'mine'
    ? [[l, t], [R + s, t], [R - s, b], [l, b]] // prettier-ignore
    : [[l + s, t], [R, t], [R, b], [l - s, b]]; // prettier-ignore
}

const middle = (r: DOMRect) => [r.left + r.width / 2, r.top + r.height / 2] as const;

export function settle(): void {
  running.forEach((a) => a.cancel());
  running = [];
  ghosts?.remove();
  ghosts = null;
}

/** Plays the way from `was` to what is on the page now. */
export function fly(root: HTMLElement | null, was: Was | null): void {
  settle();
  const stage = root?.querySelector<HTMLElement>('.fo-stage');
  if (!root || !stage || !was) return;
  const now = (root.dataset.changing as Seat | undefined) ?? null;
  if (now === was.changing) return;
  const upright = window.matchMedia('(max-aspect-ratio: 1/1), (max-width: 860px)').matches;
  const go = (el: Element, frames: Keyframe[], o: KeyframeAnimationOptions = {}) => {
    const a = el.animate(frames, { duration: MS, easing: EASE, fill: 'backwards', ...o });
    running.push(a);
    return a;
  };
  /** Where a part comes from and leaves to: its own edge of the page. */
  const edge = (m: string, by: number) => {
    const list = m.startsWith('fo-panel');
    const seat = list ? (now ?? was.changing) : m;
    if (upright) return `translateY(${(list || seat === 'theirs' ? 1 : -1) * by}%)`;
    return `translateX(${((seat === 'mine') === list ? 1 : -1) * by}%)`;
  };

  // ---- the side that stays ----
  for (const seat of ['mine', 'theirs'] as const) {
    const el = stage.querySelector<HTMLElement>(`.fo-side.${seat}`);
    const a = was.sides[seat];
    if (!el || !a) continue;
    const b = sideOf(el);
    const points = (r: [number, number][]) =>
      `polygon(${r.map(([x, y]) => `${x - b.side.left}px ${y - b.side.top}px`).join(', ')})`;
    go(el, [
      { clipPath: points(outline(seat, was.changing !== null, a.side, upright)), zIndex: 2 },
      { clipPath: points(outline(seat, now !== null, b.side, upright)), zIndex: 2 },
    ]);
    const glide = (part: string, from: DOMRect, to: DOMRect, scale: number) => {
      const [[ax, ay], [bx, by]] = [middle(from), middle(to)];
      go(el.querySelector(part)!, [
        { transform: `translate(${ax - bx}px, ${ay - by}px) scale(${scale})` },
        { transform: 'none' },
      ]);
    };
    // The rays move with the card and keep their size: scaled, they would all be drawn again.
    glide('.fo-spot', a.spot, b.spot, 1);
    for (const card of el.querySelectorAll('.fo-card'))
      go(card, [{ transform: `scale(${a.spot.width / b.spot.width})` }, { transform: 'none' }]);
    glide('.fo-words', a.words, b.words, a.font / b.font);
  }

  // ---- what comes ----
  for (const el of stage.querySelectorAll<HTMLElement>(PARTS)) {
    const m = mark(el);
    if (was.parts.has(m)) continue;
    if (m === 'fo-play')
      go(
        el.firstElementChild!,
        [{ transform: 'rotate(-20deg) scale(0)' }, {}],
        { duration: 360, delay: 200, easing: 'cubic-bezier(0.2, 1.5, 0.4, 1)' }, // prettier-ignore
      );
    else if (m === 'fo-foot') go(el, [{ transform: 'translateY(100%)' }, {}], { delay: 120 });
    else if (m.startsWith('fo-panel')) go(el, [{ transform: edge(m, 100) }, {}]);
    // Uncovered where it stands: only its card and its words come in.
    else
      for (const part of el.querySelectorAll('.fo-spot, .fo-words'))
        go(part, [{ transform: edge(m, upright ? 40 : 60) }, {}]);
  }
  const line = stage.querySelector('.fo-line');
  if (line && !now) go(line, [{ opacity: 0 }, {}], { duration: 200, delay: MS - 160 });

  // ---- what leaves: its own nodes, which React has let go of, in a page as it was ----
  const gone = [...was.parts].filter(([, p]) => !p.el.isConnected);
  if (!gone.length) return;
  const host = document.createElement('div');
  host.className = 'fo fo-gone';
  host.inert = true;
  host.setAttribute('aria-hidden', 'true');
  if (was.changing) host.dataset.changing = was.changing;
  const { left, top, width, height } = was.stage;
  host.style.cssText = `left:${left}px;top:${top}px;width:${width}px;height:${height}px`;
  for (const [m, { el, box }] of gone) {
    for (const x of [el, ...el.querySelectorAll('[id], [data-testid], [name]')])
      ['id', 'data-testid', 'name'].forEach((n) => x.removeAttribute(n));
    if (m !== 'fo-play')
      el.style.cssText += `;position:absolute;margin:0;inset:auto;left:${box.left - left}px;top:${box.top - top}px;width:${box.width}px;height:${box.height}px`;
    host.append(el);
  }
  document.body.append(host);
  ghosts = host;
  // The deck that leaves is under the list that comes; the list that leaves is over the deck.
  host.style.zIndex = now ? '0' : '3';
  for (const [m, { el }] of gone) {
    const o = { fill: 'forwards' } as const;
    if (m === 'fo-play')
      go(el.firstElementChild!, [{}, { transform: 'rotate(8deg) scale(0)' }], {
        ...o,
        duration: 200,
        easing: 'cubic-bezier(0.5, -0.4, 0.9, 0.6)',
      });
    else if (m === 'fo-foot') go(el, [{}, { transform: 'translateY(100%)' }], o);
    else go(el, [{}, { transform: edge(m, m.startsWith('fo-panel') ? 100 : 40) }], o);
  }
  window.setTimeout(() => {
    if (ghosts === host) ghosts = null;
    host.remove();
  }, MS);
}
