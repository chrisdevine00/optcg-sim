/**
 * A tablet in portrait narrower than the board (an 11-inch iPad, 834 px; 2026-12-07): the game
 * page is laid out 1024 px wide and scaled to the screen, so the board shows whole instead of the
 * "bigger screen" gate (board.md §6.4; WCAG 1.3.4), with the rail stacked below it (2026-12-08). Chromium's mobile emulation honours the
 * viewport meta as Safari does; Safari itself is checked by `ipad-smoke.spec.ts` (IPAD=1).
 */
import { expect, test } from '@playwright/test';
import { startGame } from './game-support.ts';
import { box, inside } from './support/mat.ts';

test.use({
  isMobile: true,
  hasTouch: true,
  viewport: { width: 834, height: 1112 },
  // As an iPad reports it (Chromium would otherwise report the desktop's screen).
  screen: { width: 834, height: 1194 },
});

test('an 834 px portrait tablet gets the whole board, laid out 1024 wide', async ({
  page,
}, info) => {
  test.skip(info.project.name !== '720p', 'one run is enough');
  // About the side panel below the board: playmat mode, a tablet's default, has none.
  await page.addInitScript(() => window.localStorage.setItem('optcg.playmat.v1', 'off'));
  await startGame(page, 'scenario=late&seed=7&speed=step');
  await expect(page.locator('.small-screen')).toHaveCount(0);
  await expect(page.locator('.board')).toBeVisible();
  expect(await page.evaluate(() => window.innerWidth)).toBe(1024);
  // Stacked (2026-12-08): the board across the whole width, the rail below it, the decision panel
  // on its right beside the log, and nothing below the window.
  const board = (await page.locator('.board').boundingBox())!;
  const rail = (await page.locator('.rail').boundingBox())!;
  const decision = (await page.locator('#decision').boundingBox())!;
  const log = (await page.locator('.log').boundingBox())!;
  const vh = await page.evaluate(() => window.innerHeight);
  expect(board.width).toBe(1024);
  expect(rail.y).toBeCloseTo(board.y + board.height, 0);
  expect(rail.y + rail.height).toBeLessThanOrEqual(vh + 1);
  expect(decision.x).toBeGreaterThanOrEqual(log.x + log.width - 1);
  expect(decision.y + decision.height).toBeLessThanOrEqual(vh + 1);
  await page.locator('[data-zone="my-row"].bc-leader').tap();
  await expect(page.getByRole('menuitem', { name: /^Attack/ })).toBeVisible();
  await page.keyboard.press('Escape');
  // A hand card is tapped where it peeks above the rail.
  await page
    .locator('[data-zone="hand"][data-glyph="play"]')
    .first()
    .tap({ position: { x: 20, y: 12 } });
  await expect(page.getByRole('menuitem', { name: /^Play/ })).toBeVisible();
});

test('by default it is the mat: laid out 1024 wide, five columns, no side panel', async ({
  page,
}, info) => {
  test.skip(info.project.name !== '720p', 'one run is enough');
  await startGame(page, 'scenario=late&seed=7&speed=step');
  await expect(page.locator('.mat-plate').getByTestId('end-turn')).toBeVisible();
  await expect(page.locator('.small-screen')).toHaveCount(0);
  const window_ = await page.evaluate(() => ({
    x: 0,
    y: 0,
    width: window.innerWidth,
    height: window.innerHeight,
  }));
  expect(window_.width).toBe(1024);
  expect(await box(page.locator('.board'))).toEqual(window_);
  const rail = await box(page.locator('.rail'));
  expect(Math.max(rail.width, rail.height)).toBeLessThanOrEqual(1);
  // Your Characters' five places, side by side across the board, all of it on the screen.
  const places = page.locator('[data-zone="my-chars"] > .slot.outline');
  await expect(places).toHaveCount(5);
  const five = await Promise.all((await places.all()).map(box));
  expect(new Set(five.map((b) => b.y)).size).toBe(1);
  expect(new Set(five.map((b) => b.x)).size).toBe(5);
  for (const b of five) expect(inside(b, window_)).toBe(true);
  // (A column is the board's fifth: with the side panel below, the cards are far narrower.)
  expect(five[0]!.width * 5).toBeGreaterThan(window_.width * 0.7);
  // Played by finger there.
  await page.locator('[data-zone="my-row"].bc-leader').tap();
  await expect(page.getByRole('menuitem', { name: /^Attack/ })).toBeVisible();
});
