/**
 * The deck preview (owner, 2026-12-04): a deck before it is chosen, as a list or as a grid of
 * cards with the count of each, from Setup, the Decks page and a Meta guide; and deck names that
 * say what a list is built for.
 */
import { expect, test } from '@playwright/test';
import { serveArt } from './game-support.ts';
import { axe } from './m9-support.ts';

test('Setup: a meta list is named for what it is built for, and previews as a list or a grid', async ({
  page,
}, info) => {
  await serveArt(page);
  await page.goto('./play?p1=OP17-039-rocks%231');
  await page.getByRole('button', { name: 'Change: Your deck' }).click();
  // The list picker names builds, not only events.
  const options = page.locator('select[name="mine-list"] option');
  await expect(options).toHaveCount(3);
  for (const text of await options.allTextContents()) expect(text).not.toMatch(/^List \d/);

  const open = page.getByRole('button', { name: /^Preview this deck \(Your deck\)/ });
  await open.click();
  const preview = page.getByRole('dialog', { name: /^Rocks\.D\.Xebec · / });
  await expect(preview.getByRole('button', { name: 'Close' }).first()).toBeFocused();
  await expect(preview.getByTestId('pv-facts')).toContainText('50 cards');

  // The list: every different card once, and the counts add up to the deck.
  await expect(preview.getByRole('button', { name: 'List' })).toHaveAttribute(
    'aria-pressed',
    'true',
  );
  const rows = preview.locator('.pv-row');
  await expect(rows.first()).toBeVisible();
  const counts = await preview.locator('.pv-n').allTextContents();
  expect(counts.reduce((s, c) => s + Number(c.replace(/\D/g, '')), 0)).toBe(50);
  await axe(page, info, 'deck-preview-list');

  // The grid: the same cards as tiles, each with its count in its name and on the tile.
  await preview.getByRole('button', { name: 'Grid' }).click();
  const tiles = preview.locator('.pv-tile');
  await expect(tiles).toHaveCount(counts.length);
  const badges = await preview.locator('.pv-count').allTextContents();
  expect(badges.reduce((s, c) => s + Number(c.replace(/\D/g, '')), 0)).toBe(50);
  await expect(tiles.first()).toHaveAccessibleName(/, \d cop(y|ies)$/);
  await axe(page, info, 'deck-preview-grid');

  // A card opens the inspector; closing it leaves the preview open, on the same tile.
  await tiles.first().click();
  const inspector = page.locator('dialog.inspector');
  await expect(inspector).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(inspector).toBeHidden();
  await expect(preview).toBeVisible();
  await expect(tiles.first()).toBeFocused();

  // Closing the preview gives the focus back; the view is remembered.
  await page.keyboard.press('Escape');
  await expect(preview).toBeHidden();
  await expect(open).toBeFocused();
  await open.click();
  await expect(preview.getByRole('button', { name: 'Grid' })).toHaveAttribute(
    'aria-pressed',
    'true',
  );
});

test('the Decks page and a Meta guide offer the preview', async ({ page }) => {
  await serveArt(page);
  await page.goto('decks');
  // The preview is in a row's details (slice 11).
  await page.getByRole('button', { name: 'Details: Franky · Standard', exact: true }).click();
  await expect(page.getByRole('button', { name: /^Preview: Franky · Standard$/ })).toBeVisible();
  const meta = page.locator('.deck-row2[data-deck="OP17-039-rocks#1"]');
  await meta.getByRole('button', { name: /^Details: / }).click();
  await meta.getByRole('button', { name: /^Preview: / }).click();
  const preview = page.getByRole('dialog');
  await expect(preview.getByTestId('pv-facts')).toContainText('50 cards');
  // A meta list says how it differs from the Leader's other lists.
  await expect(preview.locator('.pv-about')).toContainText(/this Leader’s other lists|only list/);
  await page.keyboard.press('Escape');

  await page.goto('meta/OP17-039');
  await page
    .getByRole('button', { name: /^Preview: Rocks\.D\.Xebec · / })
    .first()
    .click();
  await expect(page.getByRole('dialog').getByTestId('pv-facts')).toContainText('50 cards');
});
