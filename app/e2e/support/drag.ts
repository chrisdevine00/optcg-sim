/**
 * One way to drag in the e2e specs (BACKLOG §17, "a shared e2e drag helper"), by mouse or by
 * finger. Playwright's touch API can only tap, so a finger's drag is sent as real touch input
 * through Chromium's DevTools protocol (`Input.dispatchTouchEvent`); the page then sees pointer
 * events with `pointerType: 'touch'`, as on a tablet. The context needs `hasTouch: true`.
 */
import { expect, type CDPSession, type Locator, type Page } from '@playwright/test';

export interface Pt {
  x: number;
  y: number;
}

export const mid = (b: { x: number; y: number; width: number; height: number }): Pt => ({
  x: b.x + b.width / 2,
  y: b.y + b.height / 2,
});

/**
 * The element's box once it has stopped moving (two reads 80 ms apart agree). Cards slide into
 * place after the hand is shown or a card lands; a point read mid-slide can miss the card and press
 * whatever is under it instead (follow-up slice H: the cause of the Counter-drag flake).
 */
export async function settledBox(el: Locator) {
  let last = '';
  let box: { x: number; y: number; width: number; height: number } | null = null;
  await expect
    .poll(
      async () => {
        box = await el.boundingBox();
        const now = box ? [box.x, box.y, box.width, box.height].map(Math.round).join() : '';
        const still = now !== '' && now === last;
        last = now;
        return still;
      },
      { intervals: [80], timeout: 10_000 },
    )
    .toBe(true);
  return box!;
}

export interface Drag {
  /** Move the pointer (or finger) to `p` in `steps` frames. */
  to(p: Pt, steps?: number): Promise<void>;
  /** Let go where the pointer is. */
  up(): Promise<void>;
  /** By finger: put a second finger down (a drag in progress is called off). */
  second(p: Pt): Promise<void>;
}

const sessions = new WeakMap<Page, CDPSession>();
async function cdp(page: Page): Promise<CDPSession> {
  let s = sessions.get(page);
  if (!s) {
    s = await page.context().newCDPSession(page);
    sessions.set(page, s);
  }
  return s;
}

/**
 * Press at `from` and move a little past the start threshold (so the drag has begun), then on to
 * `to` when given. The press is not released: call `up()` after checking what shows mid-drag.
 */
export async function drag(
  page: Page,
  from: Pt,
  to?: Pt,
  opts: { touch?: boolean; steps?: number } = {},
): Promise<Drag> {
  const steps = opts.steps ?? 8;
  let at = from;
  if (!opts.touch) {
    await page.mouse.move(from.x, from.y);
    await page.mouse.down();
    const d: Drag = {
      to: async (p, n = steps) => {
        await page.mouse.move(p.x, p.y, { steps: n });
        at = p;
      },
      up: () => page.mouse.up(),
      second: async () => {
        throw new Error('a mouse has one pointer');
      },
    };
    await d.to({ x: from.x + 10, y: from.y - 10 }, 3);
    if (to) await d.to(to, steps);
    return d;
  }
  const s = await cdp(page);
  const touch = (type: 'touchStart' | 'touchMove' | 'touchEnd', points: Pt[]) =>
    s.send('Input.dispatchTouchEvent', {
      type,
      touchPoints: points.map((p, i) => ({ x: p.x, y: p.y, id: i })),
    });
  // A finger does not wait for the page: each point is sent on time, and the page's answers are
  // awaited at the end of the stroke. (Waiting for a frame after each point made a slow page hold the
  // finger still past the long press, which is not a drag.)
  const sent = [touch('touchStart', [from])];
  let fingers: Pt[] = [];
  const d: Drag = {
    to: async (p, n = steps) => {
      const a = at;
      for (let i = 1; i <= n; i++) {
        at = { x: a.x + ((p.x - a.x) * i) / n, y: a.y + ((p.y - a.y) * i) / n };
        // One move a frame, as a finger sends them.
        await new Promise((r) => setTimeout(r, 16));
        sent.push(touch('touchMove', [at, ...fingers]));
      }
      await Promise.all(sent.splice(0));
      await page.evaluate(() => new Promise((r) => requestAnimationFrame(r)));
    },
    up: async () => {
      await touch('touchEnd', []);
    },
    second: async (p) => {
      fingers = [p];
      await touch('touchStart', [at, p]);
    },
  };
  await d.to({ x: from.x + 12, y: from.y - 12 }, 3);
  if (to) await d.to(to, steps);
  return d;
}
