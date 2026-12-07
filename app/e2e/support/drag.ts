/**
 * One way to drag in the e2e specs (BACKLOG §17, "a shared e2e drag helper"), by mouse or by
 * finger. Playwright's touch API can only tap, so a finger's drag is sent as real touch input
 * through Chromium's DevTools protocol (`Input.dispatchTouchEvent`); the page then sees pointer
 * events with `pointerType: 'touch'`, as on a tablet. The context needs `hasTouch: true`.
 */
import type { CDPSession, Page } from '@playwright/test';

export interface Pt {
  x: number;
  y: number;
}

export const mid = (b: { x: number; y: number; width: number; height: number }): Pt => ({
  x: b.x + b.width / 2,
  y: b.y + b.height / 2,
});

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
  await touch('touchStart', [from]);
  let fingers: Pt[] = [];
  const d: Drag = {
    to: async (p, n = steps) => {
      const a = at;
      for (let i = 1; i <= n; i++) {
        at = { x: a.x + ((p.x - a.x) * i) / n, y: a.y + ((p.y - a.y) * i) / n };
        await touch('touchMove', [at, ...fingers]);
        // One move a frame, as a finger sends them.
        await page.evaluate(() => new Promise((r) => requestAnimationFrame(r)));
      }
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
