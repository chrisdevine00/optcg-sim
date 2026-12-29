/**
 * Follow-up slice E (owner, 2026-12-14): Watch's deck step offers (Play has its own list since 2026-12-28) the Decks page's filterable list.
 * "Find a deck" opens it in a dialog that starts in its filter; "Use this deck" sets the picker and
 * gives focus back to the button.
 */
import { expect, test } from '@playwright/test';
import { serveArt } from './game-support.ts';
import { axe } from './m9-support.ts';

test('Find a deck: filter the list and use a deck', async ({ page }) => {
  await serveArt(page);
  await page.goto('./watch');
  await page.getByRole('button', { name: 'Go through the details' }).click({ timeout: 20_000 });
  const open = page.getByRole('button', { name: 'Find a deck (Side A’s deck)' });
  await open.click();
  const dialog = page.getByTestId('find-deck');
  await expect(dialog).toBeVisible();
  await expect(dialog.getByRole('searchbox', { name: 'Find a deck' })).toBeFocused();
  // The chosen deck is marked, and every group of decks is there.
  await expect(dialog.locator('[aria-current="true"]')).toHaveCount(1);
  for (const h of ['Training decks', 'Tutorial decks', 'Starter decks', 'Tournament decks'])
    await expect(dialog.getByRole('heading', { name: new RegExp(`^${h}`) })).toBeVisible();
  // Playstyle tags show on the rows, as on Decks.
  await expect(dialog.locator('.deck-tags').first()).toBeVisible();
  await page.keyboard.type('zoro');
  await expect(dialog.getByTestId('deck-count')).toHaveText(/^\d+ of \d+ decks$/);
  const use = dialog.getByRole('button', { name: /^Use this deck/ }).first();
  const id = await use.locator('xpath=ancestor::li[1]').getAttribute('data-deck');
  await use.click();
  await expect(dialog).toHaveCount(0);
  await expect(open).toBeFocused();
  await expect(page.locator('select[name="a-list"]')).toHaveValue(id!);
});

test('Find a deck: Escape closes it and focus returns; it passes axe', async ({ page }, info) => {
  await serveArt(page);
  await page.goto('./watch');
  await page.getByRole('button', { name: 'Go through the details' }).click({ timeout: 20_000 });
  const open = page.getByRole('button', { name: 'Find a deck (Side A’s deck)' });
  await open.click();
  await expect(page.getByTestId('find-deck')).toBeVisible();
  await expect(page.getByTestId('find-deck').locator('.deck-tags').first()).toBeVisible();
  await axe(page, info, 'find-deck');
  await page.keyboard.press('Escape');
  await expect(page.getByTestId('find-deck')).toHaveCount(0);
  await expect(open).toBeFocused();
});
