/**
 * Slice 15 (owner's design revisions, 2026-12-09; D9): every deck preview shows its cost curve,
 * and every deck shows its playstyle tags (in the preview, and where decks are listed as rows).
 */
import { expect, test } from '@playwright/test';
import { serveArt } from './game-support.ts';
import { axe } from './m9-support.ts';

const PACE = /^(Aggressive|Midrange|Control)$/;

test('every deck in the list shows its tags: a pace, then at most one trait', async ({ page }) => {
  await serveArt(page);
  await page.goto('watch');
  await page.getByRole('button', { name: 'Go through the details' }).click({ timeout: 20_000 });
  await page.getByRole('button', { name: 'Find a deck (Side A’s deck)' }).click();
  const list = page.getByTestId('find-deck');
  const rows = list.locator('li[data-deck]');
  await expect(rows.first()).toBeVisible();
  await expect(rows.first().getByTestId('deck-tags')).toBeVisible({ timeout: 20_000 });
  const n = await rows.count();
  expect(n).toBeGreaterThan(10);
  await expect(list.getByTestId('deck-tags')).toHaveCount(n);
  const all = await rows.evaluateAll((els) =>
    els.map((el) => [...el.querySelectorAll('.deck-tag')].map((t) => t.textContent ?? '')),
  );
  for (const tags of all) {
    expect(tags.length).toBeGreaterThanOrEqual(1);
    expect(tags.length).toBeLessThanOrEqual(2);
    expect(tags[0]).toMatch(PACE);
  }
  // A tag says what it means.
  await expect(rows.first().locator('.deck-tag').first()).toHaveAttribute('title', /.{20,}/);
});

test('a deck preview shows its cost curve and its tags', async ({ page }, info) => {
  await serveArt(page);
  await page.goto('decks');
  const row = page.locator('.deck-tile[data-deck="training:franky-base"]');
  await row.getByRole('button', { name: /Preview/ }).click();
  const pv = page.locator('dialog.pv');
  const curve = pv.getByTestId('pv-curve');
  await expect(curve).toBeVisible({ timeout: 20_000 });
  const bars = curve.locator('ol > li');
  await expect(bars).toHaveCount(9);
  await expect(bars.last()).toContainText('8+');
  // The bars count every card of the deck, and the tallest is the fullest.
  const counts = await bars.evaluateAll((els) =>
    els.map((e) => Number((e as HTMLElement).dataset.count)),
  );
  expect(counts.reduce((a, b) => a + b, 0)).toBe(50);
  const heights = await bars.evaluateAll((els) =>
    els.map((e) => e.querySelector('.pv-curve-bar')!.getBoundingClientRect().height),
  );
  expect(heights.indexOf(Math.max(...heights))).toBe(counts.indexOf(Math.max(...counts)));
  await expect(curve).toContainText(/Average cost \d\.\d/);
  await expect(bars.first().locator('.sr-only')).toHaveText(/^Cost 0: \d+ cards?$/);
  await expect(pv.locator('.pv-head').getByTestId('deck-tags')).toBeVisible();
  // The curve is there in the grid view too.
  await pv.getByRole('button', { name: 'Grid' }).click();
  await expect(curve).toBeVisible();
  await axe(page, info, 'deck-preview-insight');
});
