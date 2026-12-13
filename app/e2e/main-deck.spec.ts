/**
 * Franky as the main deck, and training for one deck and its matchups (owner, 2026-12-04): Home's
 * card, Setup's default, the Settings picker and "Make this my main deck"; a matchup's own page;
 * mulligan hands dealt from the exact list; the by-matchup table on Progress.
 */
import { expect, test } from '@playwright/test';
import { serveArt } from './game-support.ts';
import { axe } from './m9-support.ts';

test('the main deck: Home, Setup, Settings and the button on a deck', async ({ page }) => {
  await serveArt(page);
  // Home shows the deck once the first-run question is answered (slice 8).
  await page.addInitScript(() =>
    localStorage.setItem('optcg.welcome.v1', JSON.stringify('know-rules')),
  );
  await page.goto('./');
  const card = page.getByTestId('home-main');
  await expect(card).toContainText('Franky · Standard');
  await expect(page.getByTestId('home-main-record')).toContainText('Not played yet');
  await expect(card.getByRole('link', { name: 'Train this deck' })).toHaveAttribute(
    'href',
    /\/train\/franky-base$/,
  );

  // A new game opens with it.
  await page.goto('./play');
  await expect(page.getByTestId('setup-row-mine')).toHaveAttribute(
    'data-value',
    'training:franky-base',
  );

  // Settings changes it, and the choice is announced.
  await page.goto('./settings');
  await page.locator('select[name="main-deck"]').selectOption('OP17-039-rocks#1');
  await page.goto('./play');
  await expect(page.getByTestId('setup-row-mine')).toHaveAttribute(
    'data-value',
    'OP17-039-rocks#1',
  );
  // A deck named in the address still wins.
  await page.goto('./play?p1=training%3Aluffy-gp');
  await expect(page.getByTestId('setup-row-mine')).toHaveAttribute(
    'data-value',
    'training:luffy-gp',
  );

  // "Make this my main deck" on a training deck's page; Train then lists it first.
  await page.goto('train/franky-gp-pudding');
  await page.getByRole('button', { name: 'Make this my main deck' }).click();
  await expect(page.getByTestId('main-deck-is')).toBeVisible();
  await page.goto('train');
  await expect(page.locator('.train-deck').first()).toContainText('Franky · Sanji & Pudding tech');
  await expect(page.locator('.train-deck').first()).toContainText('Main deck');
  await page.goto('./');
  await expect(page.getByTestId('home-main')).toContainText('Franky · Sanji & Pudding tech');
});

test('a matchup page: the plan, this list’s note, the cards, their lists and the record', async ({
  page,
}, info) => {
  await serveArt(page);
  await page.goto('train/franky-base');
  await expect(page.getByTestId('train-path-matchups')).toContainText(
    /^The matchups\. 0 of \d+ played/,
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
  await expect(page.getByTestId('drill-deck')).toContainText('Franky · Standard');
  await page.goto(
    'drills/mulligan/run?archetype=OP18-021-franky&deck=training%3Afranky-base&source=bank&count=5&sid=e2e-own',
  );
  await expect(page.getByRole('heading', { level: 1, name: /Keep or redraw/ })).toBeFocused();
  await expect(page.getByTestId('drill-progress')).toContainText('Item 1 of 5');
  await page.getByRole('button', { name: /^Keep/ }).click();
  await expect(page.getByRole('heading', { level: 1 })).toBeFocused();
});

test('Progress shows the main deck by matchup', async ({ page }) => {
  await page.goto('progress');
  await expect(
    page.getByRole('heading', { level: 3, name: 'Your main deck by matchup' }),
  ).toBeVisible();
  await expect(page.getByTestId('pg-main-none')).toBeVisible();
});
