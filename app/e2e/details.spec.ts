/**
 * A card's details on a phone, with a real finger (owner, 2026-12-30: "a lot of times I couldn't scroll
 * when I needed to on mobile and I couldn't launch the detail at all in other cases"). Every page that
 * shows cards opens them; the window scrolls to its end from anywhere on it; the page behind does not
 * move; the name and Close stay in view.
 */
import { expect, test, type Page } from '@playwright/test';
import { swipe } from './support/finger.ts';

const phone = { viewport: { width: 390, height: 664 }, hasTouch: true, isMobile: true };

const at = (page: Page) =>
  page.evaluate(() => {
    const all = [...document.querySelectorAll<HTMLDialogElement>('dialog.cd[open]')];
    const d = all[all.length - 1]!;
    const close = [...d.querySelectorAll<HTMLElement>('.cd-nav')].pop()!.getBoundingClientRect();
    return {
      top: Math.round(d.scrollTop),
      left: Math.round(d.scrollHeight - d.clientHeight - d.scrollTop),
      page: Math.round(window.scrollY + (document.querySelector('.shell')?.scrollTop ?? 0)),
      close: Math.round(close.top),
      // Nothing inside the window scrolls by itself.
      inner: [...d.querySelectorAll<HTMLElement>('*')]
        .filter((e) => /auto|scroll/.test(getComputedStyle(e).overflowY))
        .map((e) => e.className),
    };
  });

/** Swipes the open window to its end and past it, from the card, then from the words. */
async function readsToTheEnd(page: Page) {
  await expect(page.locator('dialog.cd[open]').last()).toBeVisible();
  const start = await at(page);
  expect(start.inner).toEqual([]);
  for (let i = 0; i < 8 && (await at(page)).left > 1; i++)
    await swipe(page, { x: i % 2 ? 300 : 120, y: 500 }, { x: 0, y: -380 });
  await swipe(page, { x: 120, y: 500 }, { x: 0, y: -380 });
  await swipe(page, { x: 300, y: 300 }, { x: 0, y: -200 });
  const end = await at(page);
  expect(end.left).toBeLessThanOrEqual(1);
  expect(end.page).toBe(start.page);
  expect(end.close).toBeGreaterThanOrEqual(0);
  expect(end.close).toBeLessThan(40);
}

test.describe('details under a finger, on a phone', () => {
  test.use(phone);

  test('Cards: a card with 11 versions reads to its end, and the page stays', async ({ page }) => {
    await page.goto('cards?q=OP07-021&set=all');
    await page
      .locator('main button', { hasText: /Urouge/ })
      .first()
      .tap();
    await expect(page.getByRole('group', { name: /versions/ }).getByRole('button')).toHaveCount(11);
    await readsToTheEnd(page);
    await page.getByRole('button', { name: 'Close' }).tap();
    await expect(page.locator('dialog.cd[open]')).toHaveCount(0);
    // And the page scrolls again.
    await swipe(page, { x: 200, y: 500 }, { x: 0, y: -200 });
  });

  test('Decks: a deck opens, its cards open from it, and both scroll', async ({ page }) => {
    await page.goto('decks');
    await page.locator('.deck-tile-art').first().tap();
    await readsToTheEnd(page);
    await page.locator('.pv-row').last().tap();
    await expect(page.locator('#inspector-title')).toBeVisible();
    await expect(page.getByText('in this deck')).toBeVisible();
    await readsToTheEnd(page);
    await page.getByRole('button', { name: 'Close' }).last().tap();
    await expect(page.locator('#pv-title')).toBeVisible();
  });

  test('the builder: a card of the grid and a row of the deck open', async ({ page }) => {
    await page.goto('decks');
    await page.locator('.deck-tile-art').first().tap();
    await page.getByRole('dialog').getByRole('button', { name: /^Edit/ }).tap();
    await page.locator('.b-card').first().tap();
    await readsToTheEnd(page);
    await expect(page.getByRole('group', { name: /^Copies of/ })).toBeInViewport();
    await page.getByRole('button', { name: 'Close' }).tap();
    await page.getByRole('button', { name: /^Deck: / }).tap();
    const first = page.locator('.b-row').first();
    const was = await page.getByRole('button', { name: /^Deck: / }).textContent();
    await first.tap();
    await page
      .locator('.cd-slot')
      .getByRole('button', { name: /^Remove one/ })
      .tap();
    await page.getByRole('button', { name: 'Close' }).tap();
    await expect(page.getByRole('button', { name: /^Deck: / })).not.toHaveText(was!);
  });
});

test.describe('on a computer', () => {
  test('the window has one size from card to card, and the wheel moves it alone', async ({
    page,
  }) => {
    await page.goto('cards?q=luffy&set=all');
    await page.locator('main button', { hasText: /Luffy/ }).first().click();
    const box = () => page.locator('dialog.cd').boundingBox();
    const one = await box();
    for (let i = 0; i < 6; i++) await page.keyboard.press('PageDown');
    expect(await box()).toEqual(one);
    expect(one!.width).toBeLessThanOrEqual(912);
    await page.keyboard.press('Escape');
    await expect(page.locator('dialog.cd')).toHaveCount(0);
  });
});
