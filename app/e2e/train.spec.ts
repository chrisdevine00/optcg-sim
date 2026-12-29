/**
 * `/train` (owner, 2026-11-30): the decks the owner plans to play, each against the decks of
 * today's meta. The list of decks, one deck's page, Setup's "Training decks", and a whole game
 * started from the page whose result then shows as that matchup's record.
 */
import { expect, test } from '@playwright/test';
import { playToEnd, serveArt } from './game-support.ts';
import { axe } from './m9-support.ts';

test('the six training decks, and one deck against the meta', async ({ page }, info) => {
  await serveArt(page);
  await page.goto('train');
  await expect(page.getByRole('heading', { level: 1, name: 'Train a deck' })).toBeFocused();
  await expect(page.locator('.train-deck')).toHaveCount(6);
  await axe(page, info, 'train');
  await page.getByRole('link', { name: /^Franky · Sanji Blocker tech/ }).click();
  await expect(
    page.getByRole('heading', { level: 1, name: 'Franky · Sanji Blocker tech' }),
  ).toBeFocused();

  // The list, in the preview: every card with its count, once the data has loaded.
  await page.getByRole('button', { name: /^Preview the list/ }).click();
  const preview = page.getByRole('dialog', { name: 'Franky · Sanji Blocker tech' });
  await expect(preview.getByTestId('pv-facts')).toContainText('50 cards');
  await expect(preview.locator('.pv-row')).toHaveCount(16);
  await expect(preview.locator('.pv-row').filter({ hasText: 'PRB02-012' })).toContainText('2 ×');
  await page.keyboard.press('Escape');
  await expect(page.getByRole('button', { name: /^Preview the list/ })).toBeFocused();

  // The practice built for the archetype.
  await expect(page.getByRole('link', { name: 'Read the archetype guide' })).toHaveAttribute(
    'href',
    /\/meta\/OP18-021$/,
  );
  await expect(page.getByRole('link', { name: 'Mulligan trainer' })).toHaveAttribute(
    'href',
    /\/drills\/mulligan\?archetype=OP18-021-franky&deck=training%3Afranky-gp$/,
  );

  // The meta, biggest share first, each with a plan from the Franky guide and no record yet.
  const rows = page.locator('.train-opp');
  expect(await rows.count()).toBeGreaterThanOrEqual(14);
  const rocks = rows.first();
  await expect(rocks).toHaveAttribute('data-archetype', 'OP17-039-rocks');
  await expect(rocks.locator('.train-plan')).toContainText('Stage');
  await expect(rocks.getByTestId('train-record')).toHaveText('Not played yet');
  await expect(page.getByTestId('train-total')).toContainText('Not played yet');
  // A plan that leans on a card this list cut says so, by name.
  await expect(
    page.locator('.train-opp[data-archetype="OP13-004-sabo"] .train-missing'),
  ).toContainText('Shanks (OP17-022)');
  // The mirror is marked.
  await expect(page.locator('.train-opp[data-archetype="OP18-021-franky"]')).toContainText(
    'Mirror',
  );
  await expect(page.getByRole('link', { name: /^Play next: Rocks\.D\.Xebec/ })).toBeVisible();
  // The hard matchups come first: Rocks, then Spandam (not a meta deck: the official list).
  await expect(rocks).toHaveAttribute('data-hard', '');
  await expect(rocks).toContainText('Hard matchup');
  const spandam = rows.nth(1);
  await expect(spandam).toHaveAttribute('data-archetype', 'OP18-079-spandam');
  await expect(spandam).toContainText('No top-8 results counted');
  await expect(spandam.locator('.train-plan')).toContainText('Buster Call');
  await expect(spandam.getByRole('link', { name: /^Play/ })).toHaveAttribute(
    'href',
    /p2=OP18-079-spandam%231/,
  );
  await axe(page, info, 'train-deck', true);
});

test('Play offers the training decks', async ({ page }) => {
  await serveArt(page);
  await page.goto('./play?p1=training%3Aluffy-gp');
  await expect(page.getByTestId('side-mine')).toHaveAttribute('data-deck', 'training:luffy-gp');
  await expect(page.getByTestId('play')).toBeEnabled({ timeout: 20_000 });
  await page.getByRole('button', { name: 'Change deck' }).click();
  await expect(page.locator('.fo-row[data-deck^="training:"]')).toHaveCount(6);
  await page.getByRole('button', { name: 'Done' }).click();
  // Every card of the list is automated, the newly scripted OP05-076 included.
  await page.getByRole('button', { name: 'Change opponent' }).click();
  await page.getByRole('button', { name: 'Game options' }).click();
  await page.getByText('What plays automatically').click();
  await expect(page.getByTestId('automation')).toContainText('Your deck');
  await expect(page.getByTestId('automation')).not.toContainText('not automated');
  // The way to its matchups is on Decks.
  await page.goto('./decks');
  await expect(
    page
      .locator('.deck-tile[data-deck="training:luffy-gp"]')
      .getByRole('link', { name: /^Matchup plans/ }),
  ).toHaveAttribute('href', /\/train\/luffy-gp$/);
});

test('a game started from the Train page counts in that matchup’s record', async ({ page }) => {
  test.setTimeout(300_000);
  await serveArt(page);
  await page.goto('train/franky-gp');
  await page.getByLabel('Opponent AI').selectOption('rookie');
  const rocks = page.locator('.train-opp[data-archetype="OP17-039-rocks"]');
  await expect(rocks.getByRole('link', { name: /^Play/ })).toHaveAttribute(
    'href',
    /p1=training%3Afranky-gp&p2=OP17-039-rocks%231&opp=rookie&start=1$/,
  );
  await rocks.getByRole('link', { name: /^Play/ }).click();
  await expect(page.locator('#decision')).toBeVisible({ timeout: 15_000 });
  await expect(page.locator('[data-zone="my-row"].bc-leader')).toHaveAttribute(
    'data-card',
    'OP18-021',
  );
  await playToEnd(page);
  await page.goto('train/franky-gp');
  await expect(rocks.getByTestId('train-record')).toHaveText(/^(1 won, 0 lost|0 won, 1 lost)$/);
  await expect(page.getByTestId('train-total')).toContainText(/1 won, 0 lost|0 won, 1 lost/);
  // The next game against them meets their second list; "Play next" moves on to another deck.
  await expect(rocks.getByRole('link', { name: /^Play/ })).toHaveAttribute('href', /rocks%232/);
  await expect(page.getByRole('link', { name: /^Play next: / })).not.toContainText('Rocks');
  // Another training deck has no record from that game.
  await page.goto('train/franky-base');
  await expect(page.getByTestId('train-total')).toContainText('Not played yet');
});
