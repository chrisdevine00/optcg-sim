/**
 * A finger, or an Apple Pencil, that presses, waits, moves and lifts (playmat-hold.spec.ts).
 *
 * `real` is the browser's own touch input (Chromium's DevTools protocol), with its scrolling and its
 * long-press rules. `asSafari` sends the events by hand, in any engine, with what Chromium leaves out
 * and Safari does not: a click after every lift, however long the press was. `penPress` is a pen on
 * the glass, by the DevTools protocol.
 */
import { expect, type Locator, type Page } from '@playwright/test';
import type { Pt } from './drag.ts';

export interface Finger {
  move(p: Pt, steps?: number): Promise<void>;
  up(): Promise<void>;
  /** The browser takes the touch away (a system gesture). */
  cancel(): Promise<void>;
  /** A second finger, beside it. */
  second(p: Pt): Promise<void>;
}

/** A pen, or a mouse: near the glass (`mouseMoved` with no button), pressed, moved and lifted. */
export async function penPress(page: Page, at: Pt, type: 'pen' | 'mouse' = 'pen') {
  const s = await page.context().newCDPSession(page);
  const send = (kind: 'mousePressed' | 'mouseMoved' | 'mouseReleased', p: Pt, down: boolean) =>
    s.send('Input.dispatchMouseEvent', {
      type: kind,
      x: p.x,
      y: p.y,
      button: down || kind === 'mouseReleased' ? 'left' : 'none',
      buttons: down ? 1 : 0,
      clickCount: kind === 'mouseMoved' ? 0 : 1,
      pointerType: type,
    });
  await send('mousePressed', at, true);
  return {
    move: async (p: Pt, steps = 8) => {
      const a = at;
      for (let i = 1; i <= steps; i++) {
        at = { x: a.x + ((p.x - a.x) * i) / steps, y: a.y + ((p.y - a.y) * i) / steps };
        await send('mouseMoved', at, true);
        await frame(page);
      }
    },
    up: () => send('mouseReleased', at, false).then(() => undefined),
  };
}
/** A pen held over the glass without touching it. */
export async function penHover(page: Page, at: Pt) {
  const s = await page.context().newCDPSession(page);
  for (const x of [at.x - 6, at.x - 3, at.x])
    await s.send('Input.dispatchMouseEvent', {
      type: 'mouseMoved',
      x,
      y: at.y,
      button: 'none',
      buttons: 0,
      pointerType: 'pen',
    });
}

const frame = (page: Page) => page.evaluate(() => new Promise((r) => requestAnimationFrame(r)));

async function real(page: Page, at: Pt): Promise<Finger> {
  const s = await page.context().newCDPSession(page);
  const send = (type: 'touchStart' | 'touchMove' | 'touchEnd' | 'touchCancel', points: Pt[]) =>
    s.send('Input.dispatchTouchEvent', {
      type,
      touchPoints: points.map((p, i) => ({ x: p.x, y: p.y, id: i })),
    });
  await send('touchStart', [at]);
  let more: Pt[] = [];
  return {
    move: async (p, steps = 8) => {
      const a = at;
      for (let i = 1; i <= steps; i++) {
        at = { x: a.x + ((p.x - a.x) * i) / steps, y: a.y + ((p.y - a.y) * i) / steps };
        await send('touchMove', [at, ...more]);
        await frame(page);
      }
    },
    up: () => send('touchEnd', []).then(() => undefined),
    cancel: () => send('touchCancel', []).then(() => undefined),
    second: async (p) => {
      more = [p];
      await send('touchStart', [at, p]);
    },
  };
}

async function asSafari(page: Page, at: Pt): Promise<Finger> {
  type Win = Window & { pressed?: Element | null };
  const send = (type: string, p: Pt, id = 1) =>
    page.evaluate(
      ([type, x, y, id]) => {
        const w = window as Win;
        if (type === 'pointerdown' && id === 1) w.pressed = document.elementFromPoint(x, y);
        // (An element that has left the page no longer passes its events on to the window.)
        const to = w.pressed?.isConnected ? w.pressed : document.documentElement;
        to.dispatchEvent(
          new PointerEvent(type, {
            pointerId: id,
            isPrimary: id === 1,
            pointerType: 'touch',
            clientX: x,
            clientY: y,
            bubbles: true,
            cancelable: true,
            composed: true,
          }),
        );
        if (type === 'pointerup')
          to.dispatchEvent(
            new PointerEvent('click', {
              pointerType: 'touch',
              clientX: x,
              clientY: y,
              detail: 1,
              bubbles: true,
              cancelable: true,
            }),
          );
      },
      [type, p.x, p.y, id] as const,
    );
  await send('pointerdown', at);
  return {
    move: async (p, steps = 8) => {
      const a = at;
      for (let i = 1; i <= steps; i++) {
        at = { x: a.x + ((p.x - a.x) * i) / steps, y: a.y + ((p.y - a.y) * i) / steps };
        await send('pointermove', at);
      }
    },
    up: () => send('pointerup', at),
    cancel: () => send('pointercancel', at),
    second: (p) => send('pointerdown', p, 2),
  };
}

export const press = (page: Page, at: Pt, how: 'real' | 'safari' = 'real') =>
  (how === 'real' ? real : asSafari)(page, at);

/** A point where the finger lands on it and not on what lies over it (a hand's cards overlap). */
export async function spotOn(l: Locator): Promise<Pt> {
  let at: Pt | null = null;
  await expect
    .poll(async () => {
      const last = at;
      at = await l.evaluate((el) => {
        const r = el.getBoundingClientRect();
        for (const fy of [0.5, 0.12, 0.3, 0.8])
          for (const fx of [0.5, 0.25, 0.1, 0.75]) {
            const p = { x: r.x + r.width * fx, y: r.y + r.height * fy };
            const hit = document.elementFromPoint(p.x, p.y);
            if (hit && el.contains(hit)) return p;
          }
        return null;
      });
      // (Twice the same: cards slide into place.)
      return at !== null && last !== null && at.x === last.x && at.y === last.y;
    })
    .toBe(true);
  return at!;
}

/** A swipe of the browser's own touch input, by `by` from `from`; resolves when the scrolling is over. */
export async function swipe(page: Page, from: Pt, by: Pt) {
  const s = await page.context().newCDPSession(page);
  const send = (type: 'touchStart' | 'touchMove' | 'touchEnd', p?: Pt) =>
    s.send('Input.dispatchTouchEvent', { type, touchPoints: p ? [p] : [] });
  await send('touchStart', from);
  for (let i = 1; i <= 10; i++) {
    await send('touchMove', { x: from.x + (by.x * i) / 10, y: from.y + (by.y * i) / 10 });
    await frame(page);
  }
  await send('touchEnd');
  // Until nothing moves for a few frames.
  await page.evaluate(
    () =>
      new Promise<void>((done) => {
        const tops = () =>
          [
            window.scrollY,
            ...[...document.querySelectorAll('dialog, .dock-scroll, .shell')].map(
              (e) => e.scrollTop,
            ),
          ].join();
        let was = tops();
        let still = 0;
        const look = () => {
          const now = tops();
          still = now === was ? still + 1 : 0;
          was = now;
          if (still > 8) done();
          else requestAnimationFrame(look);
        };
        requestAnimationFrame(look);
      }),
  );
  await s.detach();
}
