/**
 * Slice 9 (owner's design revisions, 2026-12-09): cut the words. A page intro is one line with
 * the detail behind a details control; the sealed builder is in view on load; no reviewed page
 * more than doubles in length at half width.
 */
import { expect, test, type Page } from '@playwright/test';
import { serveArt } from './game-support.ts';

const answered = (page: Page) =>
  page.addInitScript(() => {
    if (!localStorage.getItem('optcg.welcome.v1'))
      localStorage.setItem('optcg.welcome.v1', JSON.stringify('know-rules'));
  });

const INTROS = ['play', 'watch', 'sealed', 'train', 'decks', 'drills'];
const REVIEWED = ['', 'play', 'train', 'train/franky-base', 'sealed', 'watch', 'decks', 'settings'];

test('each page intro is one line, and its detail opens from a details control', async ({
  page,
}) => {
  await serveArt(page);
  await answered(page);
  await page.setViewportSize({ width: 1280, height: 720 });
  for (const route of INTROS) {
    await page.goto(route);
    const lede = page.locator('main .lede').first();
    await expect(lede, route).toBeVisible();
    const lines = await lede.evaluate((el) => {
      const cs = getComputedStyle(el);
      return Math.round(el.getBoundingClientRect().height / parseFloat(cs.lineHeight));
    });
    expect(lines, `${route}: the intro is one line`).toBe(1);
  }
  // The detail is still there, behind the control.
  await page.goto('watch');
  const more = page.locator('details.more').first();
  await expect(more.locator('.more-body')).toBeHidden();
  await more.locator('summary').click();
  await expect(more.locator('.more-body')).toContainText('Flag the moves that look wrong');
  // A matchup tile on a training deck's page shows its plan on request.
  await page.goto('train/franky-base');
  const tile = page.locator('.train-opp').first();
  await expect(tile.locator('.train-plan')).toBeHidden();
  await tile.locator('summary').click();
  await expect(tile.locator('.train-plan')).toBeVisible();
});

test('no reviewed page more than doubles in length at half width', async ({ page }) => {
  await serveArt(page);
  await answered(page);
  for (const route of REVIEWED) {
    const heights: number[] = [];
    for (const width of [1280, 640]) {
      await page.setViewportSize({ width, height: 720 });
      await page.goto(route || './');
      await page.locator('h1').first().waitFor();
      await page.waitForTimeout(600);
      heights.push(await page.evaluate(() => document.documentElement.scrollHeight));
    }
    expect(heights[1]! / heights[0]!, `/${route}: ${heights.join(' → ')}`).toBeLessThanOrEqual(2);
  }
});

test('the sealed builder is in view on load', async ({ page }) => {
  test.setTimeout(120_000);
  await serveArt(page);
  await page.setViewportSize({ width: 1280, height: 720 });
  await page.goto('sealed');
  await page.getByRole('button', { name: 'Get your six packs' }).click();
  await page.getByRole('button', { name: 'Skip to the full pool' }).click();
  await expect(page.getByRole('heading', { level: 2, name: 'Build your deck' })).toBeVisible();
  // Coming back to the event: the builder, with cards of the pool, is on screen without scrolling.
  await page.reload();
  const pool = page.getByTestId('sealed-pool').locator('.sealed-face').first();
  await expect(pool).toBeVisible();
  expect(await page.evaluate(() => window.scrollY)).toBe(0);
  const box = (await pool.boundingBox())!;
  expect(box.y + box.height, 'a pool card is fully in view').toBeLessThanOrEqual(720);
  await expect(page.locator('main .lede')).toHaveCount(0);
});
