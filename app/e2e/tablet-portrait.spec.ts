/**
 * A tablet in portrait narrower than the board (an 11-inch iPad, 834 px; 2026-12-07): the game
 * page is laid out 1024 px wide and scaled to the screen, so the board shows whole instead of the
 * "bigger screen" gate (board.md §6.4; WCAG 1.3.4). Chromium's mobile emulation honours the
 * viewport meta as Safari does; Safari itself is checked by `ipad-smoke.spec.ts` (IPAD=1).
 */
import { expect, test } from '@playwright/test';
import { startGame } from './game-support.ts';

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
  await startGame(page, 'scenario=late&seed=7&speed=step');
  await expect(page.locator('.small-screen')).toHaveCount(0);
  await expect(page.locator('.board')).toBeVisible();
  expect(await page.evaluate(() => window.innerWidth)).toBe(1024);
  await page.locator('[data-zone="my-row"].bc-leader').tap();
  await expect(page.getByRole('menuitem', { name: /^Attack/ })).toBeVisible();
});
