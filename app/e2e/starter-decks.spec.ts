/**
 * The official starter decks in the lists of decks (owner, 2026-12-28): found by number, name,
 * Leader or color, previewed, copied and chosen, at phone, iPad and desktop sizes.
 */
import { expect, test, type Page } from '@playwright/test';
import { serveArt } from './game-support.ts';
import { axe } from './m9-support.ts';

const SIZES = [
  ['phone', 390, 844],
  ['iPad upright', 834, 1194],
  ['iPad on its side', 1194, 834],
  ['desktop', 1280, 720],
] as const;

test.beforeEach(({ page: _page }, info) => {
  test.skip(info.project.name !== '720p', 'the test sets its own sizes');
});

const noSidewaysScroll = (page: Page) =>
  page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth);

const answered = (page: Page) =>
  page.addInitScript(() => localStorage.setItem('optcg.welcome.v1', JSON.stringify('know-rules')));

for (const [size, width, height] of SIZES) {
  test(`Decks at ${size} size: show the starter decks, find one, preview it`, async ({
    page,
  }, info) => {
    await page.setViewportSize({ width, height });
    await serveArt(page);
    await page.goto('./decks');
    const kinds = page.getByRole('group', { name: 'Kind of deck' });
    await kinds.getByRole('button', { name: /^Starter decks 42$/ }).click();
    const tiles = page.locator('.deck-tile');
    await expect(tiles).toHaveCount(42);
    // Newest first, and each says its Leader, number, product and color.
    const first = tiles.first();
    await expect(first.getByRole('heading')).toHaveText('Mr.0 (Crocodile)');
    await expect(first).toContainText('ST-38 · Baroque Works · Blue/Black');
    await expect(first.locator('.deck-status')).toHaveCount(0);
    expect(await noSidewaysScroll(page)).toBe(true);
    await axe(page, info, `starter-decks-${width}`);

    const find = page.getByRole('searchbox', { name: 'Find a deck' });
    for (const words of ['ST-15', 'st15', 'red newgate']) {
      await find.fill(words);
      await expect(page.locator('[data-deck="starter:st15"]')).toBeVisible();
    }
    await find.fill('st15');
    await expect(tiles).toHaveCount(1);
    await expect(tiles.locator('.deck-status')).toHaveText('Not Standard-legal');
    await tiles.getByRole('button', { name: /^Preview: ST-15/ }).click();
    const preview = page.getByRole('dialog', { name: 'ST-15 · RED Edward.Newgate' });
    await expect(preview.getByTestId('pv-facts')).toContainText('50 cards');
    await expect(preview.getByTestId('starter-note')).toContainText(
      'different cards have rotated out',
    );
    await preview.getByRole('button', { name: 'Close' }).click();
    await expect(preview).toHaveCount(0);
  });

  test(`Home at ${size} size: choose starter decks for both sides and play`, async ({
    page,
  }, info) => {
    await page.setViewportSize({ width, height });
    await answered(page);
    await serveArt(page);
    await page.goto('./');
    const mine = page.getByTestId('side-mine');
    const theirs = page.getByTestId('side-theirs');
    await expect(page.getByTestId('play')).toBeEnabled({ timeout: 20_000 });
    await page.getByRole('button', { name: 'Change deck' }).click();
    const panel = page.getByTestId('panel');
    await expect(panel).toContainText('Starter decks');
    // The banned Leader's deck can be played too, and the screen says what it is.
    await panel.getByRole('searchbox').fill('st-10 law');
    await expect(panel.locator('.fo-row')).toHaveCount(1);
    await panel.locator('.fo-row').click();
    await expect(mine).toContainText('ST-10 · The Three Captains');
    await expect(mine).toContainText('Not Standard-legal');
    expect(await noSidewaysScroll(page)).toBe(true);
    await axe(page, info, `home-starter-${width}`);
    await page.getByRole('button', { name: 'Done' }).click();
    await page.getByRole('button', { name: 'Change opponent' }).click();
    await panel.getByText('Rookie', { exact: true }).click();
    await panel.getByRole('searchbox').fill('st01');
    await panel.locator('.fo-row[data-deck="starter:st01"]').click();
    await page.getByRole('button', { name: 'Done' }).click();
    // Both are there after a reload, before anything is pressed.
    await page.reload();
    await expect(mine).toHaveAttribute('data-deck', 'starter:st10-ST10-001');
    await expect(theirs).toHaveAttribute('data-deck', 'starter:st01');
    await expect(page.getByTestId('play')).toBeEnabled({ timeout: 20_000 });
    await page.getByTestId('play').click();
    await expect(page.locator('#decision')).toBeVisible({ timeout: 30_000 });
  });
}

test('an address names a starter deck: Play, a reload of it, and Watch', async ({ page }) => {
  await answered(page);
  await serveArt(page);
  await page.goto('./play?p1=starter:st29&p2=starter%3Ast13-ST13-002&opp=rookie&seed=3&start=1');
  await expect(page.locator('#decision')).toBeVisible({ timeout: 30_000 });

  await page.goto('./play');
  await page.getByRole('button', { name: 'Change deck' }).click();
  await page.locator('.fo-row[data-deck="starter:st14"]').click();
  await expect(page).toHaveURL(/p1=starter%3Ast14/);
  await page.getByRole('button', { name: 'Done' }).click();
  await page.reload();
  await expect(page.getByTestId('side-mine')).toHaveAttribute('data-deck', 'starter:st14');

  await page.goto('./watch?a=starter:st29&b=starter:st38');
  await expect(page.locator('main')).toContainText('ST-29 · Egghead');
  await expect(page.locator('main')).toContainText('ST-38 · Baroque Works');
  await page.getByRole('button', { name: 'Go through the details' }).click();
  await page.locator('select[name="a-archetype"]').selectOption('starter');
  await page.locator('select[name="a-list"]').selectOption('starter:st01');
  await expect(page.getByTestId('starter-note')).toContainText('Not Standard-legal');
});

test('a starter deck can be a favorite, and leads the list on Home', async ({ page }) => {
  await answered(page);
  await serveArt(page);
  await page.goto('./decks');
  await page.getByRole('searchbox', { name: 'Find a deck' }).fill('st29');
  await page.getByRole('button', { name: /^Favorite: ST-29/ }).click();
  await page.goto('./');
  await page.getByRole('button', { name: 'Change deck' }).click();
  const favorites = page.locator('.fo-group').first();
  await expect(favorites).toContainText('Favorites');
  await expect(favorites.locator('[data-deck="starter:st29"]')).toBeVisible();
  await expect(page.locator('.fo-row[data-deck="starter:st29"]')).toHaveCount(1);
});

test('Edit copies a deck that has left Standard as Extra Regulation', async ({ page }) => {
  await serveArt(page);
  await page.goto('./decks');
  await page.getByRole('searchbox', { name: 'Find a deck' }).fill('st01');
  await page.getByRole('button', { name: 'Edit a copy: ST-01 · Straw Hat Crew' }).click();
  await expect(page).toHaveURL(/\/decks\/[^/:]+$/);
  await expect(page.getByLabel('Deck checks')).toContainText('Extra Regulation', {
    timeout: 20_000,
  });
  await expect(page.getByLabel('Deck checks').locator('li.fail')).toHaveCount(0);
});

test('without the lists the rest works, and a link to a starter deck starts no other game', async ({
  page,
}) => {
  await answered(page);
  await serveArt(page);
  await page.route(/starter-data/, (r) => r.abort());
  await page.goto('./decks');
  await expect(page.getByText('The starter decks didn’t load.')).toBeVisible();
  await expect(page.locator('.deck-tile').first()).toBeVisible();
  // A remembered starter deck that did not arrive is passed over.
  await page.evaluate(() =>
    localStorage.setItem('optcg.home.v1', JSON.stringify({ deck: 'starter:st29' })),
  );
  await page.goto('./');
  await expect(page.getByTestId('side-mine')).toHaveAttribute('data-deck', 'training:franky-base');
  await page.getByRole('button', { name: 'Change deck' }).click();
  await expect(page.getByTestId('panel')).toContainText('The starter decks didn’t load.');
  await page.goto('./play?p1=starter:st29&start=1');
  await expect(page.getByRole('button', { name: 'Reload' })).toBeVisible();
  await expect(page.locator('#decision')).toHaveCount(0);
});
