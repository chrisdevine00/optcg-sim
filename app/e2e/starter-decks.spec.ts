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

for (const [size, width, height] of SIZES) {
  test(`Decks at ${size} size: show the starter decks, find one, preview it`, async ({
    page,
  }, info) => {
    await page.setViewportSize({ width, height });
    await serveArt(page);
    await page.goto('./decks');
    const kinds = page.getByRole('group', { name: 'Kind of deck' });
    await kinds.getByRole('button', { name: /^Starter decks 41$/ }).click();
    const rows = page.locator('.deck-row2');
    await expect(rows).toHaveCount(41);
    await expect(page.getByRole('heading', { level: 2 })).toHaveText([/^Starter decks/]);
    // Newest first, and each says its number, product, Leader, color and Standard.
    const first = rows.first();
    await expect(first).toContainText('ST-38 · Baroque Works');
    await expect(first).toContainText('Mr.0(Crocodile)');
    await expect(first).toContainText('Blue');
    await expect(first).toContainText('Standard-legal');
    expect(await noSidewaysScroll(page)).toBe(true);
    await axe(page, info, `starter-decks-${width}`);

    const find = page.getByRole('searchbox', { name: 'Find a deck' });
    for (const words of ['ST-15', 'st15', 'red newgate']) {
      await find.fill(words);
      await expect(page.locator('[data-deck="starter:st15"]')).toBeVisible();
    }
    // The one we could not confirm is named, not silently absent.
    await find.fill('st-36');
    await expect(rows).toHaveCount(0);
    await expect(page.getByTestId('starters-missing')).toContainText('ST-36');
    await find.fill('st15');
    await expect(rows).toHaveCount(1);
    await expect(rows).toContainText('Not Standard-legal');
    await rows.getByRole('button', { name: /^Details: ST-15/ }).click();
    await expect(rows).toContainText('different cards have rotated out');
    expect(await noSidewaysScroll(page)).toBe(true);
    await rows.getByRole('button', { name: /^Preview: ST-15/ }).click();
    const preview = page.getByRole('dialog', { name: 'ST-15 · RED Edward.Newgate' });
    await expect(preview.getByTestId('pv-facts')).toContainText('50 cards');
    await expect(preview.getByTestId('starter-note')).toContainText('Not Standard-legal');
    await preview.getByRole('button', { name: 'Close' }).click();
    await expect(preview).toHaveCount(0);
  });

  test(`Setup at ${size} size: choose starter decks for both sides and start`, async ({ page }) => {
    await page.setViewportSize({ width, height });
    await serveArt(page);
    await page.goto('./play?opp=rookie&seed=5');
    await page.getByRole('button', { name: 'Go through the details' }).click({ timeout: 20_000 });
    // Yours by "Find a deck": the banned Leader's deck can be played too.
    await page.getByRole('button', { name: 'Find a deck (Your deck)' }).click();
    const dialog = page.getByTestId('find-deck');
    await dialog.getByRole('button', { name: /^Starter decks/ }).click();
    await dialog.getByRole('searchbox').fill('st-10 law');
    await dialog
      .getByRole('button', { name: 'Use this deck: ST-10 · The Three Captains · Trafalgar Law' })
      .click();
    await expect(page.locator('select[name="mine-list"]')).toHaveValue('starter:st10-ST10-001');
    await expect(page.getByTestId('starter-note')).toContainText('Trafalgar Law, is banned');
    // Theirs by the two menus.
    await page.getByRole('button', { name: 'Opponent’s deck', exact: true }).click();
    await page.locator('select[name="theirs-archetype"]').selectOption('starter');
    await page.locator('select[name="theirs-list"]').selectOption('starter:st01');
    await page.getByRole('button', { name: 'Skip to the summary' }).click();
    await page.getByRole('button', { name: 'Start game' }).click();
    await expect(page.locator('#decision')).toBeVisible({ timeout: 20_000 });
  });
}

test('an address and the main deck can name a starter deck', async ({ page }) => {
  await serveArt(page);
  await page.goto('./play?p1=starter:st29&p2=starter%3Ast13-ST13-002&opp=rookie&seed=3&start=1');
  await expect(page.locator('#decision')).toBeVisible({ timeout: 20_000 });

  await page.goto('./watch?a=starter:st29&b=starter:st38');
  await expect(page.locator('main')).toContainText('ST-29 · Egghead');
  await expect(page.locator('main')).toContainText('ST-38 · Baroque Works');

  await page.goto('./settings');
  await page.locator('select[name="main-deck"]').selectOption('starter:st14');
  await page.goto('./');
  await page.getByRole('button', { name: 'Just look around' }).click();
  await expect(page.getByTestId('home-main')).toContainText('ST-14 · 3D2Y');
  await page.goto('./play');
  await expect(page.locator('main')).toContainText('ST-14 · 3D2Y');
});

test('"Copy to edit" copies a deck that has left Standard as Extra Regulation', async ({
  page,
}) => {
  await serveArt(page);
  await page.goto('./decks');
  await page.getByRole('searchbox', { name: 'Find a deck' }).fill('st01');
  await page.getByRole('button', { name: 'Copy to edit: ST-01 · Straw Hat Crew' }).click();
  await expect(page).toHaveURL(/\/decks\/[^/:]+$/);
  await expect(page.getByLabel('Deck checks')).toContainText('Extra Regulation', {
    timeout: 20_000,
  });
  await expect(page.getByLabel('Deck checks').locator('li.fail')).toHaveCount(0);
});

test('without the lists the rest works, and a link to a starter deck starts no other game', async ({
  page,
}) => {
  await serveArt(page);
  await page.route(/starter-data/, (r) => r.abort());
  await page.goto('./decks');
  await expect(page.getByText('The starter decks didn’t load.')).toBeVisible();
  await expect(page.getByRole('heading', { name: /^Tournament decks/ })).toBeVisible();
  await page.goto('./play?p1=starter:st29&start=1');
  await expect(page.getByRole('button', { name: 'Reload' })).toBeVisible();
  await expect(page.locator('#decision')).toHaveCount(0);
});
