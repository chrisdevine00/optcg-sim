/**
 * Your deck, and training for one deck and its matchups (owner, 2026-12-04; the deck is picked on Home
 * since 2026-12-28): a matchup's own page; mulligan hands dealt from the exact list; the by-matchup
 * table on Progress.
 */
import { expect, test } from '@playwright/test';
import { serveArt } from './game-support.ts';
import { axe } from './m9-support.ts';

test('the deck picked on Home is the deck everywhere; an address still wins', async ({ page }) => {
  await serveArt(page);
  await page.addInitScript(() =>
    localStorage.setItem('optcg.welcome.v1', JSON.stringify('know-rules')),
  );
  const mine = page.getByTestId('side-mine');
  await page.goto('./play');
  await expect(mine).toHaveAttribute('data-deck', 'training:franky-base');
  await page.getByRole('button', { name: 'Change deck' }).click();
  await page.locator('.fo-row[data-deck="OP17-039-rocks#1"]').click();
  await page.goto('./');
  await expect(mine).toHaveAttribute('data-deck', 'OP17-039-rocks#1');
  await page.goto('./play?p1=training%3Aluffy-gp');
  await expect(mine).toHaveAttribute('data-deck', 'training:luffy-gp');
  await page.goto('./');
  await expect(mine).toHaveAttribute('data-deck', 'OP17-039-rocks#1');

  // A training deck's page has the star.
  await page.goto('train/franky-gp-pudding');
  const star = page.getByRole('button', { name: /^Favorite: Franky/ });
  await star.click();
  await expect(star).toHaveAttribute('aria-pressed', 'true');
  await page.goto('decks');
  await expect(page.locator('.deck-tile[data-deck="training:franky-gp-pudding"]')).toBeVisible();
  await expect(
    page
      .locator('.deck-tile[data-deck="training:franky-gp-pudding"]')
      .getByRole('button', { name: /^Favorite: / }),
  ).toHaveAttribute('aria-pressed', 'true');
});

test('a matchup page: the plan, this list’s note, the cards, their lists and the record', async ({
  page,
}, info) => {
  await serveArt(page);
  await page.goto('train/franky-base');
  await expect(page.getByTestId('train-path-matchups')).toContainText(
    /^The matchups0 of \d+ played/,
  );
  const sabo = page.locator('.train-opp[data-archetype="OP13-004-sabo"]');
  // The list has no Shanks: the row says what this list does about it.
  await expect(sabo.locator('.train-note')).toContainText('No Shanks here.');
  await sabo.getByRole('link', { name: /^Matchup page/ }).click();
  await expect(
    page.getByRole('heading', { level: 1, name: 'Franky · Standard against Sabo' }),
  ).toBeFocused();
  await expect(page.getByTestId('mu-plan')).toContainText('Loki');
  await expect(page.getByTestId('mu-note')).toContainText('With this list: No Shanks here.');
  await expect(page.getByTestId('mu-record')).toHaveText('Not played yet');

  // A card the plan names opens the inspector, and focus comes back to it.
  const luffy = page.getByRole('button', { name: /Monkey\.D\.Luffy OP18-118/ });
  await luffy.click();
  await expect(page.locator('dialog.inspector')).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(luffy).toBeFocused();

  // Their lists, each with a preview and a game.
  const lists = page.locator('.train-their li');
  expect(await lists.count()).toBeGreaterThanOrEqual(1);
  await expect(lists.first().getByRole('link', { name: /^Play/ })).toHaveAttribute(
    'href',
    /p1=training%3Afranky-base&p2=OP13-004-sabo%231&opp=\w+&start=1$/,
  );
  await lists
    .first()
    .getByRole('button', { name: /^Preview: Sabo · / })
    .click();
  await expect(page.getByRole('dialog').getByTestId('pv-facts')).toContainText('50 cards');
  await page.keyboard.press('Escape');
  await axe(page, info, 'train-matchup', true);

  // The mirror has a plan (train/plans.ts); an unknown Leader has no page. The decks with no guide
  // yet are not in the pinned meta this build uses: app/test/train-plans.test.ts covers them.
  await page.goto('train/franky-base/OP18-021');
  await expect(page.getByTestId('mu-plan')).toContainText('The mirror.');
  await page.goto('train/franky-base/XX00-000');
  await expect(
    page.getByRole('heading', { level: 1, name: 'That matchup does not exist' }),
  ).toBeVisible();
});

test('mulligan hands are dealt from the exact list', async ({ page }) => {
  await serveArt(page);
  await page.goto('train/franky-base');
  await page.getByRole('link', { name: 'Mulligan trainer' }).click();
  await expect(page.getByTestId('drill-only')).toContainText('Hands from Franky · Standard');
  await page.goto(
    'drills/mulligan/run?archetype=OP18-021-franky&deck=training%3Afranky-base&source=bank&count=5&sid=e2e-own',
  );
  await expect(page.getByRole('heading', { level: 1, name: /Keep or redraw/ })).toBeFocused();
  await expect(page.getByTestId('drill-progress')).toContainText('Item 1 of 5');
  await page.getByRole('button', { name: /^Keep/ }).click();
  await expect(page.getByRole('heading', { level: 1 })).toBeFocused();
});

test('Progress shows your deck by matchup', async ({ page }) => {
  await page.goto('progress');
  await expect(page.getByRole('heading', { level: 3, name: 'Your deck by matchup' })).toBeVisible();
  await expect(page.getByTestId('pg-main-none')).toBeVisible();
});
