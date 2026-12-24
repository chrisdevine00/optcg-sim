/** Playmat mode's games and rectangles (playmat.spec.ts, playmat-prompts.spec.ts). */
import { expect, type Locator, type Page } from '@playwright/test';
import { startGame } from '../game-support.ts';

export const SIDEWAYS = { width: 1180, height: 820 };
export const UPRIGHT = { width: 1024, height: 1473 };
export const BOTH = [
  ['sideways', SIDEWAYS],
  ['upright', UPRIGHT],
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
  await expect(page.locator('.mat-plate')).toHaveCount(1);
}

export async function matGame(page: Page, query: string, size = SIDEWAYS, store = {}) {
  await openMat(page, query, size, store);
  await expect(page.locator('.mat-plate').getByTestId('end-turn')).toBeVisible();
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
