/**
 * Slice 10 (owner's design revisions, 2026-12-09): one setup for Play and Watch, as a quick start,
 * an optional walk through the details, then a summary; and a game starts from Home in two clicks.
 */
import { expect, test, type Page } from '@playwright/test';
import { serveArt } from './game-support.ts';
import { axe } from './m9-support.ts';

const answered = (page: Page) =>
  page.addInitScript(() => {
    if (!localStorage.getItem('optcg.welcome.v1'))
      localStorage.setItem('optcg.welcome.v1', JSON.stringify('know-rules'));
  });

test('a game against the default opponent starts in two clicks from Home', async ({
  page,
}, info) => {
  await serveArt(page);
  await answered(page);
  await page.goto('./');
  // Click one: setup opens on Home, already filled in.
  await page
    .getByTestId('home-main')
    .getByRole('button', { name: /^Play / })
    .click();
  const dialog = page.getByTestId('quick-play');
  await expect(dialog).toBeVisible();
  await expect(page).toHaveURL(/\/optcg-sim\/$/);
  await expect(dialog.getByTestId('setup-row-mine')).toHaveAttribute(
    'data-value',
    'training:franky-base',
  );
  await expect(dialog.getByTestId('setup-row-opponent')).toContainText('Pirate AI');
  await axe(page, info, 'home-quick-play');
  // Click two: the game.
  await dialog.getByRole('button', { name: 'Start game' }).click();
  await expect(page.locator('#decision')).toBeVisible({ timeout: 30_000 });
  await expect(page.locator('.oppname')).toContainText('Pirate AI');
});

test('Home’s setup closes back to the Play button, and its details can be changed there', async ({
  page,
}) => {
  await serveArt(page);
  await answered(page);
  await page.goto('./');
  const play = page.getByTestId('home-main').getByRole('button', { name: /^Play / });
  await play.click();
  const dialog = page.getByTestId('quick-play');
  await dialog.getByRole('button', { name: 'Change: Opponent', exact: true }).click();
  await dialog.getByLabel(/Rookie AI/).check();
  await dialog.getByRole('button', { name: 'Skip to the summary' }).click();
  await expect(dialog.getByTestId('setup-row-opponent')).toHaveAttribute('data-value', 'rookie');
  await page.keyboard.press('Escape');
  await expect(dialog).toHaveCount(0);
  await expect(play).toBeFocused();
});

test('Play: every option of the old setup page is reachable through the details', async ({
  page,
}, info) => {
  await serveArt(page);
  await page.goto('./play');
  await expect(page.getByRole('button', { name: 'Start game' })).toBeEnabled({ timeout: 20_000 });
  await page.getByRole('button', { name: 'Go through the details' }).click();
  // Step 1: your deck.
  await expect(page.getByRole('heading', { level: 2, name: 'Your deck' })).toBeFocused();
  await expect(page.locator('select[name="mine-archetype"]')).toBeVisible();
  await expect(page.locator('select[name="mine-list"]')).toBeVisible();
  await expect(page.getByRole('button', { name: /^Preview this deck/ })).toBeVisible();
  await axe(page, info, 'setup-step-deck');
  // Step 2: the opponent, the four AIs and a second player with names.
  await page.getByRole('button', { name: 'Next: Opponent' }).click();
  for (const name of [/Warlord AI/, /Emperor AI/, /Pirate AI/, /Rookie AI/])
    await expect(page.getByRole('radio', { name })).toBeVisible();
  await page.getByRole('radio', { name: /Second player at this device/ }).check();
  await page.getByLabel('Player 1 name').fill('Ann');
  await page.getByLabel('Player 2 name').fill('Bo');
  await axe(page, info, 'setup-step-opponent');
  // Step 3: their deck.
  await page.getByRole('button', { name: /^Next: / }).click();
  await expect(page.getByRole('heading', { level: 2, name: 'Bo’s deck' })).toBeFocused();
  await expect(page.locator('select[name="theirs-archetype"]')).toBeVisible();
  await expect(page.locator('select[name="theirs-list"]')).toBeVisible();
  // Step 4: the game's options.
  await page.getByRole('button', { name: 'Next: Game options' }).click();
  await page.getByRole('radio', { name: 'Ann chooses' }).check();
  await expect(page.getByRole('checkbox', { name: /Skip empty windows/ })).toBeChecked();
  await page.getByLabel(/^Seed/).fill('42');
  await axe(page, info, 'setup-step-game');
  // The summary says what was chosen, and Back returns to a step.
  await page.getByRole('button', { name: 'See the summary' }).click();
  await expect(page.getByRole('heading', { level: 2, name: 'This game' })).toBeFocused();
  await expect(page.getByTestId('setup-row-opponent')).toContainText('Ann and Bo');
  await expect(page.getByTestId('setup-row-game')).toContainText('Ann chooses first or second');
  await expect(page.getByTestId('setup-row-game')).toContainText('seed 42');
  await axe(page, info, 'setup-summary');
  // "Always skip to my decisions" is offered against an AI.
  await page.getByRole('button', { name: 'Change: Opponent', exact: true }).click();
  await page.getByRole('radio', { name: /Rookie AI/ }).check();
  await page.getByRole('button', { name: 'Game options' }).click();
  await page.getByRole('checkbox', { name: /Always skip to my decisions/ }).check();
  await page.getByRole('button', { name: 'Back' }).click();
  await expect(page.getByRole('heading', { level: 2, name: 'Opponent’s deck' })).toBeFocused();
  await page.getByRole('button', { name: 'Skip to the summary' }).click();
  await expect(page.getByTestId('setup-row-game')).toContainText('skips to your decisions');
  await page.getByRole('button', { name: 'Start game' }).click();
  await expect(page.locator('#decision')).toBeVisible({ timeout: 30_000 });
  await expect(page.locator('.oppname')).toContainText('Rookie AI');
});

test('Watch uses the same setup: summary, steps, summary', async ({ page }, info) => {
  await serveArt(page);
  await page.goto('./watch');
  await expect(page.getByRole('heading', { level: 2, name: 'This game' })).toBeVisible();
  await expect(page.getByTestId('setup-row-a')).toContainText('Franky');
  await axe(page, info, 'watch-summary');
  await page.getByRole('button', { name: 'Go through the details' }).click();
  await expect(page.locator('select[name="a-archetype"]')).toBeVisible();
  await page.locator('input[name="ta"]').first().check();
  await page.getByRole('button', { name: 'Next: Side B' }).click();
  await expect(page.locator('select[name="b-list"]')).toBeVisible();
  await expect(page.locator('input[name="tb"]')).toHaveCount(3);
  await page.getByRole('button', { name: 'Next: Game options' }).click();
  await page.getByRole('radio', { name: 'Side B chooses' }).check();
  await expect(page.getByRole('checkbox', { name: /Repeatable/ })).toBeVisible();
  await page.locator('input[name="seed"]').fill('7');
  await axe(page, info, 'watch-step-game');
  await page.getByRole('button', { name: 'See the summary' }).click();
  await expect(page.getByTestId('setup-row-game')).toContainText('Side B chooses first or second');
  await expect(page.getByTestId('setup-row-game')).toContainText('seed 7');
  await expect(page.getByRole('button', { name: 'Start watching' })).toBeEnabled();
});
