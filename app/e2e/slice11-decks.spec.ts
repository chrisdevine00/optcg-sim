/**
 * The Decks page (slice 11; the Leaders' cards since 2026-12-28): every deck as its Leader's card with
 * Play and Edit, found by typing; the card opens the deck. The builder's rows show a thumbnail.
 */
import { expect, test } from '@playwright/test';
import { serveArt } from './game-support.ts';
import { axe } from './m9-support.ts';

test('a deck is found among more than thirty by typing, opens, and plays', async ({
  page,
}, info) => {
  await serveArt(page);
  await page.goto('decks');
  const tiles = page.locator('.deck-tile');
  await expect(tiles.first()).toBeVisible();
  expect(await tiles.count()).toBeGreaterThan(30);
  await expect(page.locator('main .btn.primary')).toHaveCount(1);
  await expect(tiles.first().locator('.face')).toBeVisible();
  await expect(tiles.first()).toContainText('Not played yet');
  await axe(page, info, 'decks-grid');
  // Decks, Meta and Cards are one library, under Decks.
  const tabs = page.getByRole('navigation', { name: 'Library' });
  await expect(tabs.getByRole('link')).toHaveText(['Decks', 'Meta', 'Cards']);
  await expect(tabs.locator('[aria-current="page"]')).toHaveText('Decks');

  await page.getByLabel('Find a deck').fill('kaido maria');
  await expect(tiles).toHaveCount(1);
  await expect(page.getByTestId('deck-count')).toHaveText(/^1 of \d+ decks$/);
  const kaido = tiles.first();
  await expect(kaido.getByRole('heading')).toHaveText('Kaido');
  await kaido.getByRole('button', { name: /^Preview: Kaido/ }).click();
  await expect(page.getByRole('dialog').getByTestId('pv-facts')).toContainText('50 cards');
  await page.keyboard.press('Escape');
  await page.getByLabel('Find a deck').fill('zzzz');
  await expect(page.getByText('No deck matches “zzzz”.')).toBeVisible();

  // A training deck has its plans; Play opens the face-off with it.
  await page.getByLabel('Find a deck').fill('trigger-proof');
  await expect(tiles).toHaveCount(1);
  await expect(tiles.getByRole('link', { name: /^Matchup plans/ })).toHaveAttribute(
    'href',
    /\/train\/franky-trigger$/,
  );
  await tiles.getByRole('link', { name: /^Play: / }).click();
  await expect(page.getByTestId('side-mine')).toHaveAttribute(
    'data-deck',
    'training:franky-trigger',
  );
});

test('Edit opens a copy in the builder, and its deck rows show a thumbnail', async ({
  page,
}, info) => {
  await serveArt(page);
  await page.goto('decks');
  await page.getByLabel('Find a deck').fill('kaido maria');
  await page.getByRole('button', { name: /^Edit a copy: Kaido/ }).click();
  await expect(page).toHaveURL(/\/decks\/[^/:]+$/);
  const row = page.locator('.deck-group li').first();
  await expect(row).toBeVisible({ timeout: 20_000 });
  await expect(row.locator('.deck-thumb .face')).toBeVisible();
  await expect(row.locator('.deck-n')).toHaveText(/^×\d$/);
  expect(await page.locator('.deck-group li .deck-thumb').count()).toBe(
    await page.locator('.deck-group li').count(),
  );
  await axe(page, info, 'builder-rows');
  // The copy is among the decks, ready to play.
  await page.goto('decks');
  await expect(page.locator('.deck-card')).toHaveCount(1);
  await expect(page.locator('.deck-card .deck-status')).toHaveCount(0);
});
