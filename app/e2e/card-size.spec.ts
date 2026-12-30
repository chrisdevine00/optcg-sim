/**
 * The card detail in a game (owner, 2026-12-27): a corner pulled by mouse or by finger makes it bigger,
 * the next card opens as large, a button does it without dragging, and it scrolls as one.
 */
import { expect, test, type Page } from '@playwright/test';
import { startGame } from './game-support.ts';
import { drag } from './support/drag.ts';
import { box, matGame } from './support/mat.ts';

const LATE = 'scenario=late&seed=7&speed=4';
const detail = (page: Page) => page.locator('.dock.pinned');

test.beforeEach(({ page: _page }, info) => {
  test.skip(info.project.name !== '720p', 'sets its own sizes: one run is enough');
});

async function openCard(page: Page) {
  await page.locator('[data-zone="my-row"].bc-leader').focus();
  await page.keyboard.press('i');
  await expect(detail(page)).toBeVisible();
}
/** Everything under the title bar scrolls together, and no part of it on its own. */
async function scrollsAsOne(page: Page) {
  await page.addStyleTag({ content: '.dock.pinned { height: 200px !important; }' });
  const s = await page.locator('.dock.pinned .dock-scroll').evaluate((el) => {
    const top = () => el.querySelector('.dock-art')!.getBoundingClientRect().top;
    const from = top();
    el.scrollTop = 60;
    const inner = [...el.querySelectorAll('*')].filter(
      (x) => /auto|scroll/.test(getComputedStyle(x).overflowY) && x.scrollHeight > x.clientHeight,
    );
    return { moved: Math.round(from - top()), inner: inner.length };
  });
  expect(s).toEqual({ moved: 60, inner: 0 });
  await expect(page.getByRole('button', { name: 'Close (Escape)' })).toBeInViewport();
}

test('by mouse, beside the normal board', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await startGame(page, LATE);
  await openCard(page);
  const was = await box(detail(page));
  await page.mouse.move(was.x + 2, was.y + was.height - 2);
  await page.mouse.down();
  await page.mouse.move(was.x - 298, was.y + was.height + 98, { steps: 6 });
  await page.mouse.up();
  const now = await box(detail(page));
  expect(Math.round(now.width - was.width)).toBe(300);
  expect(Math.round(now.height - was.height)).toBe(100);
  expect(Math.round(now.x + now.width)).toBe(Math.round(was.x + was.width));
  // Closed and opened again: as wide.
  await page.getByRole('button', { name: 'Close (Escape)' }).click();
  await expect(detail(page)).toHaveCount(0);
  await openCard(page);
  expect((await box(detail(page))).width).toBe(now.width);
  await scrollsAsOne(page);
});

test('without dragging: a button makes it larger, and normal again', async ({ page }) => {
  await matGame(page, LATE, { width: 1194, height: 790 });
  await openCard(page);
  const was = await box(detail(page));
  await page.getByRole('button', { name: 'Larger' }).click();
  expect((await box(detail(page))).width).toBeGreaterThan(was.width * 2);
  await page.getByRole('button', { name: 'Normal size' }).click();
  expect(await box(detail(page))).toEqual(was);
});

for (const [name, size] of [
  ['iPad', { width: 834, height: 1107 }],
  ['iPad on its side', { width: 1194, height: 790 }],
] as const) {
  test.describe(name, () => {
    test.use({ hasTouch: true, isMobile: true });
    test('by finger, on the playmat', async ({ page }) => {
      await matGame(page, LATE, size);
      await openCard(page);
      const was = await box(detail(page));
      const at = { x: was.x + was.width - 4, y: was.y + was.height - 4 };
      const d = await drag(page, at, undefined, { touch: true });
      await d.to({ x: at.x + 50, y: at.y + 70 }, 6);
      await d.up();
      const now = await box(detail(page));
      expect(now.width).toBeGreaterThan(was.width + 40);
      expect(Math.round(now.height - was.height)).toBe(70);
      await scrollsAsOne(page);
    });
  });
}

// (On a phone it is a sheet the width of the screen: details.spec.ts.)
