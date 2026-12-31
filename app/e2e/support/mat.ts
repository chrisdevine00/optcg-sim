/** Playmat mode's games and rectangles (playmat.spec.ts, playmat-prompts.spec.ts). */
import { expect, type Locator, type Page } from '@playwright/test';
import { startGame } from '../game-support.ts';

export const SIDEWAYS = { width: 1180, height: 820 };
export const UPRIGHT = { width: 1024, height: 1473 };
export const BOTH = [
  ['sideways', SIDEWAYS],
  ['upright', UPRIGHT],
] as const;

/** Every shape it is drawn for: an iPad both ways, an iPhone in Safari, a desktop. */
export const SCREENS = [
  ['iPad', { width: 834, height: 1107 }],
  ['iPad sideways', { width: 1194, height: 790 }],
  ['iPhone', { width: 393, height: 659 }],
  ['desktop', { width: 1440, height: 900 }],
] as const;

/** The mode on, whatever covers the board (a curtain, the opening hand). */
export async function openMat(page: Page, query: string, size = SIDEWAYS, store = {}) {
  await page.setViewportSize(size);
  await page.addInitScript((more) => {
    window.localStorage.setItem('optcg.playmat.v1', 'on');
    for (const [k, v] of Object.entries(more as Record<string, string>))
      window.localStorage.setItem(k, v);
  }, store);
  await startGame(page, query);
  await expect(page.locator('.mat-bar')).toHaveCount(1);
}

export async function matGame(page: Page, query: string, size = SIDEWAYS, store = {}) {
  await openMat(page, query, size, store);
  await expect(page.locator('.mat-bar').getByTestId('end-turn')).toBeVisible();
}

export const box = async (l: Locator) => (await l.boundingBox())!;
export type Box = Awaited<ReturnType<typeof box>>;
export const hit = (a: Box, b: Box) =>
  a.x < b.x + b.width - 0.5 &&
  b.x < a.x + a.width - 0.5 &&
  a.y < b.y + b.height - 0.5 &&
  b.y < a.y + a.height - 0.5;
export const inside = (a: Box, b: Box) =>
  a.x >= b.x - 0.5 &&
  a.y >= b.y - 0.5 &&
  a.x + a.width <= b.x + b.width + 0.5 &&
  a.y + a.height <= b.y + b.height + 0.5;

/**
 * The opponent attacks a Leader with five Life while the pointer rests on that Leader, so its details
 * are open as the hit shakes the board (2026-12-30: the mat fell back to the side panel there).
 */
export async function takeHitsWhileReading(page: Page) {
  const many = (id: string, n: number) => Array.from({ length: n }, () => id);
  const spec = {
    ...{ mode: 'ai', seed: 9, turn: 4, activePlayer: 'p2', firstPlayer: 'p1' },
    p1: {
      leader: 'ST01-001',
      life: many('OP01-012', 5),
      // (With a Counter in hand the hit is asked about.)
      hand: many('OP01-012', 4),
      deck: many('OP01-012', 20),
    },
    p2: {
      leader: 'ST04-001',
      life: many('OP01-012', 3),
      hand: [],
      characters: many('OP01-025', 2),
      deck: many('OP01-012', 20),
    },
  };
  const scene = Buffer.from(JSON.stringify(spec)).toString('base64url');
  await startGame(page, `scenario=json:${scene}&speed=3`);
  /** What the mat says of the player's Life, or that the mat is gone. */
  const life = () =>
    page.evaluate(
      () => [...document.querySelectorAll('.board.mat .life-n')].at(-1)?.textContent ?? 'no mat',
    );
  const take = page.locator('#take-hit');
  const answers = page.locator('#take-hit, #trigger-hand');
  await expect(take).toBeVisible();
  await page.locator('.mc[data-zone="my-row"].bc-leader').hover();
  await expect(page.locator('.dock')).toBeVisible();
  // (The Life card is shown first, and leaves when it is added to the hand. By the keyboard's click,
  // so the pointer stays on the Leader.)
  await expect
    .poll(
      async () => {
        await answers.evaluateAll((all) => all.forEach((b) => (b as HTMLElement).click()));
        return life();
      },
      { timeout: 20_000 },
    )
    .toMatch(/^[0-4]$|no mat/);
  expect(await life()).not.toBe('no mat');
  await expect(page.locator('.board')).not.toHaveAttribute('data-hit');
  await expect(page.locator('.mat-bar')).toHaveCount(1);
  await expect(page.locator('.board.mat')).toHaveCount(1);
}
