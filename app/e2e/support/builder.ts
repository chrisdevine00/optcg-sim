/** The deck builder, as a player uses it: what is done to the whole deck is in its ⋮ menu. */
import { expect, type Page } from '@playwright/test';

export async function deckMenu(page: Page, item: string | RegExp) {
  await page.getByRole('button', { name: 'Deck menu' }).click();
  await page.getByRole('menu').getByText(item).click();
}

export async function newDeck(page: Page) {
  await page.goto('./decks');
  await page.getByRole('button', { name: 'New deck', exact: true }).click();
  await expect(page.locator('.builder')).toBeVisible({ timeout: 20_000 });
}

/** A new deck with this list in it. */
export async function importDeck(page: Page, text: string) {
  await newDeck(page);
  await deckMenu(page, 'Import a list');
  await page.locator('#import-text').fill(text);
  await page.getByRole('button', { name: /^Import \d+ cards$/ }).click();
  await expect(page.locator('#import-text')).toHaveCount(0);
}

/** What is wrong with the deck, beside its number of cards. */
export const deckCheck = (page: Page) => page.locator('#deck-check');
export async function legalDeck(page: Page) {
  await expect(deckCheck(page)).toContainText('50 of 50');
  await expect(deckCheck(page)).toHaveAttribute('data-ok', 'true');
}
