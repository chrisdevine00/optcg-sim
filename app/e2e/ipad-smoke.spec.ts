/**
 * The board in Safari's engine on an 11-inch iPad, landscape and portrait (2026-12-07), in playmat
 * mode (an iPad’s default) and with the side panel: it loads
 * (no "bigger screen" gate either way up), fits the window, and a game is played by taps. Finger
 * drags are covered in Chromium (`drag-feel.spec.ts`) and were checked by hand in the iOS
 * Simulator. IPAD=1 switches it on (the nightly installs WebKit).
 */
import { expect, test, type Page } from '@playwright/test';
import { startGame } from './game-support.ts';
import { box, inside, takeHitsWhileReading } from './support/mat.ts';

test.skip(!process.env.IPAD, 'IPAD=1 runs the iPad smoke test (WebKit)');

const LATE = 'scenario=late&seed=7&speed=step';

/** Plays a card from the hand, then aims the Leader at theirs, all by taps. */
async function playAndAim(page: Page) {
  const before = await page.locator('[data-zone="my-chars"].bc').count();
  // Tapped where it peeks: in portrait the rail is stacked below the board, over its middle.
  await page
    .locator('[data-zone="hand"][data-glyph="play"]')
    .first()
    .tap({ position: { x: 20, y: 12 } });
  const mat = (await page.locator('.mat-bar').count()) > 0;
  if (mat) await page.locator('.bar-btns .bbtn.gold').tap();
  else await page.getByRole('menuitem', { name: /^Play/ }).tap();
  await expect(page.locator('[data-zone="my-chars"].bc')).toHaveCount(before + 1);
  await page.locator('[data-zone="my-row"].bc-leader').tap();
  if (!mat) await page.getByRole('menuitem', { name: /^Attack/ }).tap();
  await page.locator('[data-zone="opp-row"].bc-leader').tap();
  await expect(page.locator('#confirm-attack')).toBeVisible();
}

test.describe('on a first visit', () => {
  // Nothing stored: the project's settings would turn playmat mode off (playwright.config.ts).
  test.use({ storageState: { cookies: [], origins: [] } });

  test('by default the mat fills the screen, and a card is played and an attack declared by taps', async ({
    page,
  }) => {
    // As an iPad reports it: Playwright's WebKit emulates touch but answers 0 here.
    await page.addInitScript(() =>
      Object.defineProperty(Navigator.prototype, 'maxTouchPoints', { get: () => 5 }),
    );
    await startGame(page, LATE);
    await expect(page.locator('.mat-bar').getByTestId('end-turn')).toBeVisible();
    await expect(page.locator('.small-screen')).toHaveCount(0);
    const size = await page.evaluate(() => ({
      x: 0,
      y: 0,
      width: window.innerWidth,
      height: window.innerHeight,
    }));
    expect(await box(page.locator('.board'))).toEqual(size);
    const rail = await box(page.locator('.rail'));
    expect(Math.max(rail.width, rail.height)).toBeLessThanOrEqual(1);
    await playAndAim(page);
    expect(inside(await box(page.locator('#confirm-attack')), size)).toBe(true);
  });
});

test('with the side panel the board loads, fits, and a card is played and an attack declared by taps', async ({
  page,
}) => {
  // The layout with the side panel, which an iPad has with playmat mode off.
  await page.addInitScript(() => window.localStorage.setItem('optcg.playmat.v1', 'off'));
  await startGame(page, LATE);
  await expect(page.locator('.small-screen')).toHaveCount(0);
  const board = (await page.locator('.board').boundingBox())!;
  const vw = await page.evaluate(() => window.innerWidth);
  expect(board.x + board.width).toBeLessThanOrEqual(vw + 1);
  // Portrait (taller than wide): the rail is below the board, not beside it.
  const vh = await page.evaluate(() => window.innerHeight);
  if (vh > vw)
    expect((await page.locator('.rail').boundingBox())!.y).toBeCloseTo(board.y + board.height, 0);
  await playAndAim(page);
});

test('on the mat, a hit while a card is being read leaves the game there', async ({ page }) => {
  await page.addInitScript(() => window.localStorage.setItem('optcg.playmat.v1', 'on'));
  await takeHitsWhileReading(page);
});
