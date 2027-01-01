/** A deck's name: what it is called before it has one, and the pencil that changes it, in both places. */
import { expect, test, type Page } from '@playwright/test';
import { serveArt } from './game-support.ts';
import { deckMenu, importDeck, newDeck } from './support/builder.ts';

const field = (page: Page) => page.getByRole('textbox', { name: 'Deck name' });
const title = (page: Page) => page.getByRole('heading', { level: 1 });
const choose = async (page: Page, id: string) => {
  await page.locator('#deck-search').fill(id);
  await page.locator('.b-card').first().click();
  await page.getByRole('button', { name: 'Choose this Leader' }).click();
};

test.beforeEach(async ({ page }) => {
  await serveArt(page);
});

test('a new deck goes by its Leader until it is named; a name of the player’s stays', async ({
  page,
}) => {
  await newDeck(page);
  await expect(title(page)).toHaveText('New deck');
  await choose(page, 'OP18-021');
  await expect(title(page)).toHaveText('Franky deck');
  await deckMenu(page, 'Change Leader');
  await choose(page, 'OP17-039');
  await expect(title(page)).toHaveText('Rocks.D.Xebec deck');
  await page.getByRole('button', { name: /^Rename: / }).click();
  await field(page).fill('Friday deck');
  await page.keyboard.press('Enter');
  await expect(title(page)).toHaveText('Friday deck');
  await expect(page.getByRole('button', { name: 'Rename: Friday deck' })).toBeFocused();
  await deckMenu(page, 'Change Leader');
  await choose(page, 'OP18-021');
  await expect(title(page)).toHaveText('Friday deck');
  await page.reload();
  await expect(title(page)).toHaveText('Friday deck');
});

test('a press on the name opens it; Escape and an empty name keep the old one; leaving keeps the new', async ({
  page,
}) => {
  await importDeck(page, '1xOP17-039\n4xOP17-040');
  await title(page).click({ force: true });
  await expect(field(page)).toBeFocused();
  await field(page).fill('Not this');
  await page.keyboard.press('Escape');
  await expect(title(page)).toHaveText('Rocks.D.Xebec deck');
  await deckMenu(page, 'Rename');
  await field(page).fill('   ');
  await page.keyboard.press('Enter');
  await expect(title(page)).toHaveText('Rocks.D.Xebec deck');
  await deckMenu(page, 'Rename');
  await field(page).fill('Kept');
  await page.locator('#deck-search').click();
  await expect(title(page)).toHaveText('Kept');
});

test('a deck is renamed on the Decks page, where it stands', async ({ page }) => {
  await importDeck(page, '1xOP17-039\n4xOP17-040');
  await page.goto('./decks');
  const tile = page.locator('.deck-card');
  await tile.getByRole('button', { name: 'Rename: Rocks.D.Xebec deck' }).click();
  await field(page).fill('League night');
  await page.keyboard.press('Enter');
  await expect(tile.getByTestId('deck-name')).toHaveText('League night');
  await expect(tile.getByRole('button', { name: 'Rename: League night' })).toBeFocused();
  await expect(tile.getByRole('link', { name: 'Edit: League night' })).toBeVisible();
});

test('a press on Edit right after typing a name keeps the name and opens the deck', async ({
  page,
}) => {
  await importDeck(page, '1xOP17-039\n4xOP17-040');
  await page.goto('./decks');
  const tile = page.locator('.deck-card');
  await tile.getByRole('button', { name: /^Rename: / }).click();
  await field(page).fill('Quick');
  const edit = tile.getByRole('link', { name: /^Edit: / });
  await edit.scrollIntoViewIfNeeded();
  const b = (await edit.boundingBox())!;
  // Near its lower edge, as a hurried finger does: nothing may move under it.
  await page.mouse.move(b.x + b.width / 2, b.y + b.height - 6);
  await page.mouse.down();
  await expect(field(page)).toHaveCount(0);
  // (A pressed button gives by a pixel.)
  expect(Math.abs((await edit.boundingBox())!.y - b.y)).toBeLessThan(3);
  await page.mouse.up();
  await expect(title(page)).toHaveText('Quick');
});

test('the longest name stays inside the header and the tile, on a phone too', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 667 });
  await importDeck(page, '1xOP17-039\n4xOP17-040');
  await deckMenu(page, 'Rename');
  await field(page).fill('W'.repeat(60));
  await page.keyboard.press('Enter');
  const fits = () => page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth);
  expect(await fits()).toBe(true);
  await expect(page.getByRole('button', { name: /^Rename: W/ })).toBeInViewport();
  await page.goto('./decks');
  await expect(page.locator('.deck-card')).toBeVisible();
  expect(await fits()).toBe(true);
});
