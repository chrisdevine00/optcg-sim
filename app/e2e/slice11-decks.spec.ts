/**
 * Slice 11 (owner's design revisions, 2026-12-09): decks are found in one filterable list, a row
 * shows the Leader, what the list is built for and at most two controls, and the builder's deck
 * rows show a thumbnail.
 */
import { expect, test } from '@playwright/test';
import { serveArt } from './game-support.ts';
import { axe } from './m9-support.ts';

test('a deck is found among more than thirty by typing, with no dropdown', async ({
  page,
}, info) => {
  await serveArt(page);
  await page.goto('decks');
  const rows = page.locator('.deck-row2');
  await expect(rows.first()).toBeVisible();
  expect(await rows.count()).toBeGreaterThan(30);
  // The starter decks say if they are Standard-legal once the cards are here.
  await expect(page.locator('[data-deck="starter:st38"] .deck-status')).toBeVisible();
  await expect(page.locator('main select')).toHaveCount(0);
  await axe(page, info, 'decks-list');

  // Every row: the Leader, "built for" (or a saved deck's state), and at most two controls.
  for (const row of await rows.all()) {
    await expect(row.locator('.deck-row2-name b')).not.toBeEmpty();
    await expect(row.locator('.deck-built, .deck-status')).toHaveCount(1);
    expect(await row.locator('.deck-row2-ctl').locator('a, button').count()).toBeLessThanOrEqual(2);
    await expect(row.getByRole('button', { name: /^Preview/ })).toHaveCount(0);
  }
  // The Leader's card is drawn on the row.
  await expect(rows.first().locator('.deck-thumb .face')).toBeVisible();

  await page.getByLabel('Find a deck').fill('kaido maria');
  await expect(rows).toHaveCount(1);
  await expect(page.getByTestId('deck-count')).toHaveText(/^1 of \d+ decks$/);
  const kaido = rows.first();
  await expect(kaido.locator('.deck-row2-name b')).toHaveText('Kaido');
  await expect(kaido.locator('.deck-built')).toContainText('Black Maria package');

  // The rundown and the preview are behind the details control.
  const details = kaido.getByRole('button', { name: /^Details: Kaido/ });
  await expect(details).toHaveAttribute('aria-expanded', 'false');
  await details.click();
  await expect(details).toHaveAttribute('aria-expanded', 'true');
  await expect(kaido.locator('.deck-row2-more')).toContainText('50 cards');
  await expect(kaido.getByRole('button', { name: /^Preview: Kaido/ })).toBeVisible();
  await axe(page, info, 'decks-list-details');

  await page.getByLabel('Find a deck').fill('zzzz');
  await expect(page.getByText('No deck matches “zzzz”.')).toBeVisible();

  // A training deck's card rundown is in its details.
  await page.getByLabel('Find a deck').fill('trigger-proof');
  await expect(rows).toHaveCount(1);
  await expect(rows.first()).not.toContainText('Nola');
  await rows
    .first()
    .getByRole('button', { name: /^Details: / })
    .click();
  await expect(rows.first().locator('.deck-row2-more')).toContainText('Nola');
});

test('"Copy to edit" opens the builder, and its deck rows show a thumbnail', async ({
  page,
}, info) => {
  await serveArt(page);
  await page.goto('decks');
  await page.getByLabel('Find a deck').fill('kaido maria');
  await page.getByRole('button', { name: /^Copy to edit: Kaido/ }).click();
  await expect(page).toHaveURL(/\/decks\/[^/:]+$/);
  const row = page.locator('.deck-group li').first();
  await expect(row).toBeVisible({ timeout: 20_000 });
  await expect(row.locator('.deck-thumb .face')).toBeVisible();
  await expect(row.locator('.deck-n')).toHaveText(/^×\d$/);
  expect(await page.locator('.deck-group li .deck-thumb').count()).toBe(
    await page.locator('.deck-group li').count(),
  );
  await axe(page, info, 'builder-rows');
  // The copy is listed under "Your decks", with its state.
  await page.goto('decks');
  await expect(page.locator('.deck-card')).toHaveCount(1);
  await expect(page.locator('.deck-card .deck-status')).toHaveText('✓ Ready to play');
});
