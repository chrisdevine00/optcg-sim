/**
 * The board in Safari's engine on an 11-inch iPad, landscape and portrait (2026-12-07): it loads
 * (no "bigger screen" gate either way up), fits the window, and a game is played by taps. Finger
 * drags are covered in Chromium (`drag-feel.spec.ts`) and were checked by hand in the iOS
 * Simulator. IPAD=1 switches it on (the nightly installs WebKit).
 */
import { expect, test } from '@playwright/test';
import { startGame } from './game-support.ts';

test.skip(!process.env.IPAD, 'IPAD=1 runs the iPad smoke test (WebKit)');

test('the board loads, fits, and a card is played and an attack declared by taps', async ({
  page,
}) => {
  await startGame(page, 'scenario=late&seed=7&speed=step');
  await expect(page.locator('.small-screen')).toHaveCount(0);
  const board = (await page.locator('.board').boundingBox())!;
  const vw = await page.evaluate(() => window.innerWidth);
  expect(board.x + board.width).toBeLessThanOrEqual(vw + 1);
  // Portrait (taller than wide): the rail is below the board, not beside it.
  const vh = await page.evaluate(() => window.innerHeight);
  if (vh > vw)
    expect((await page.locator('.rail').boundingBox())!.y).toBeCloseTo(board.y + board.height, 0);
  const before = await page.locator('[data-zone="my-chars"].bc').count();
  // Tapped where it peeks: in portrait the rail is stacked below the board, over its middle.
  await page
    .locator('[data-zone="hand"][data-glyph="play"]')
    .first()
    .tap({ position: { x: 20, y: 12 } });
  await page.getByRole('menuitem', { name: /^Play/ }).tap();
  await expect(page.locator('[data-zone="my-chars"].bc')).toHaveCount(before + 1);
  await page.locator('[data-zone="my-row"].bc-leader').tap();
  await page.getByRole('menuitem', { name: /^Attack/ }).tap();
  await page.locator('[data-zone="opp-row"].bc-leader').tap();
  await expect(page.locator('#confirm-attack')).toBeVisible();
});
