/**
 * Slice 16 (owner's design revisions, 2026-12-09): every game starts with a versus intro, skip
 * works at once, and Calm and reduced motion give a still version.
 * The other specs run with the intro switched off (playwright.config.ts); these switch it on.
 */
import { expect, test, type Page } from '@playwright/test';
import { serveArt } from './game-support.ts';
import { axe } from './m9-support.ts';

test.use({ storageState: { cookies: [], origins: [] } });

const PLAY = './play?p1=training%3Afranky-base&p2=OP17-058-kaido%231&opp=pirate&seed=7&start=1';
const WATCH =
  './watch?a=training%3Afranky-base&b=training%3Afranky-gp&ta=rookie&tb=rookie&seed=7&start=1';
const moving = (page: Page) =>
  page.evaluate(() => document.getAnimations().filter((a) => a.playState === 'running').length);

test('a game against the AI opens with the two Leaders, a few facts and a Skip button', async ({
  page,
}, info) => {
  await serveArt(page);
  await page.goto(PLAY);
  const vs = page.getByTestId('versus');
  await expect(vs).toBeVisible({ timeout: 30_000 });
  await expect(vs.getByRole('heading', { level: 1 })).toHaveText('Franky versus Kaido');
  const sides = vs.locator('.vs-side');
  await expect(sides).toHaveCount(2);
  await expect(sides.nth(0)).toContainText('You');
  await expect(sides.nth(0)).toContainText('Franky · Standard');
  await expect(sides.nth(1)).toContainText('Pirate AI');
  for (const s of await sides.all()) {
    await expect(s.locator('.vs-facts li')).not.toHaveCount(0);
    expect(await s.locator('.vs-facts li').count()).toBeLessThanOrEqual(4);
  }
  await expect(vs.locator('.vs-mark')).toHaveText('VS');
  // It moves (Effects are Full by default), and the board is not there yet.
  expect(await moving(page)).toBeGreaterThan(0);
  await expect(page.locator('#decision')).toHaveCount(0);
  const skip = vs.getByRole('button', { name: /^Skip/ });
  await expect(skip).toBeFocused();
  if (info.project.name === '720p') await axe(page, info, 'versus');
  // Skip works at once: the board is there in the same moment.
  await skip.click();
  await expect(vs).toHaveCount(0);
  await expect(page.locator('#decision')).toBeVisible({ timeout: 15_000 });
});

test('left alone, the intro ends by itself and the game starts; any key skips it too', async ({
  page,
}) => {
  await serveArt(page);
  await page.goto(PLAY);
  const vs = page.getByTestId('versus');
  await expect(vs).toBeVisible({ timeout: 30_000 });
  await expect(vs).toHaveCount(0, { timeout: 6000 });
  await expect(page.locator('#decision')).toBeVisible({ timeout: 15_000 });
  // A new game from the address again: a key skips.
  await page.goto(PLAY);
  await expect(vs).toBeVisible({ timeout: 30_000 });
  await page.keyboard.press('Escape');
  await expect(vs).toHaveCount(0);
  await expect(page.locator('#decision')).toBeVisible({ timeout: 15_000 });
});

test('Watch the AI opens with the intro too, naming both sides', async ({ page }) => {
  await serveArt(page);
  await page.goto(WATCH);
  const vs = page.getByTestId('versus');
  await expect(vs).toBeVisible({ timeout: 30_000 });
  await expect(vs.locator('.vs-side').nth(0)).toContainText('Rookie AI');
  await expect(vs.locator('.vs-side').nth(1)).toContainText('Rookie AI');
  await vs.click({ position: { x: 20, y: 20 } });
  await expect(vs).toHaveCount(0);
  // (On the mat, as nothing is stored: its panel is a drawer there.)
  await expect(page.locator('.mat-bar')).toBeVisible({ timeout: 15_000 });
});

test('a game started from setup opens with the intro', async ({ page }) => {
  await serveArt(page);
  await page.addInitScript(() =>
    window.localStorage.setItem('optcg.welcome.v1', JSON.stringify('know-rules')),
  );
  await page.goto('./play');
  await page
    .getByRole('button', { name: /^Start/ })
    .first()
    .click();
  await expect(page.getByTestId('versus')).toBeVisible({ timeout: 30_000 });
});

for (const how of ['reduced motion', 'Calm'] as const)
  test(`${how}: the intro is a still screen, and Skip still works`, async ({ page }) => {
    if (how === 'reduced motion') await page.emulateMedia({ reducedMotion: 'reduce' });
    else await page.addInitScript(() => window.localStorage.setItem('optcg.fx.v1', 'calm'));
    await serveArt(page);
    await page.goto(PLAY);
    const vs = page.getByTestId('versus');
    await expect(vs).toBeVisible({ timeout: 30_000 });
    expect(await page.evaluate(() => document.documentElement.classList.contains('fx'))).toBe(
      false,
    );
    expect(await moving(page)).toBe(0);
    // Everything is in its place from the first frame.
    await expect(vs.locator('.vs-mark')).toBeVisible();
    expect(
      await vs
        .locator('.vs-side')
        .first()
        .evaluate((e) => getComputedStyle(e).animationName),
    ).toBe('none');
    await vs.getByRole('button', { name: /^Skip/ }).click();
    await expect(page.locator('#decision')).toBeVisible({ timeout: 15_000 });
  });

test('a set position (a scenario) and a link with intro=0 go straight to the board', async ({
  page,
}) => {
  await serveArt(page);
  await page.goto('./play?scenario=late&seed=7&opp=rookie&start=1');
  await expect(page.locator('#decision')).toBeVisible({ timeout: 15_000 });
  await expect(page.getByTestId('versus')).toHaveCount(0);
  await page.goto(`${PLAY}&intro=0`);
  await expect(page.locator('#decision')).toBeVisible({ timeout: 15_000 });
  await expect(page.getByTestId('versus')).toHaveCount(0);
});
