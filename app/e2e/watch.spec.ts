/**
 * Watch mode (owner, 2026-12-05): the AI plays both decks while the page shows each decision with
 * its reason. A move can be flagged with a note (the game pauses for it), the board can show
 * either side, and Skip runs the game to its end.
 */
import { expect, test } from '@playwright/test';
import { serveArt } from './game-support.ts';
import { axe } from './m9-support.ts';

// Rookie on both sides: quick, and its seeded choices make the game the same on every run.
const GAME =
  './watch?a=training%3Afranky-base&b=training%3Afranky-gp&ta=rookie&tb=rookie&seed=7&start=1';

test('setup names both sides, and Start begins a game the AI plays alone', async ({ page }) => {
  await serveArt(page);
  await page.goto('./watch');
  await expect(page.getByRole('heading', { level: 1, name: 'Watch the AI' })).toBeVisible();
  await expect(page.getByTestId('setup-row-a')).toBeVisible();
  await page.getByRole('button', { name: 'Change: Side A (at the bottom)' }).click();
  await expect(page.getByRole('radiogroup', { name: 'Side A’s AI' })).toBeVisible();
  await page.getByRole('button', { name: 'Next: Side B' }).click();
  await expect(page.getByRole('radiogroup', { name: 'Side B’s AI' })).toBeVisible();
  await page.getByRole('button', { name: 'Skip to the summary' }).click();
  await page.getByRole('button', { name: 'Start watching' }).click();
  await expect(page.getByTestId('watch-panel')).toBeVisible({ timeout: 30_000 });
  // The address now names this game, seed included, so a reload sets it up again.
  await expect(page).toHaveURL(/seed=\d+/);
});

test('decisions arrive with their reasons; a flag pauses and keeps a note; Skip ends the game', async ({
  page,
}, info) => {
  test.setTimeout(180_000);
  await serveArt(page);
  await page.goto(GAME);
  const panel = page.getByTestId('watch-panel');
  await expect(panel).toBeVisible({ timeout: 30_000 });
  // A mirror: both sides are named by their Leader with A and B, never "You".
  await expect(panel.getByRole('heading', { level: 2 })).toContainText('Franky (A)');
  await expect(panel.getByRole('heading', { level: 2 })).toContainText('Franky (B)');
  await expect(page.getByTestId('watch-list').locator('li')).not.toHaveCount(0, {
    timeout: 30_000,
  });
  await expect(page.getByTestId('watch-figures')).toContainText(/action \d+/);

  // Flag the decision shown: the game holds while the note is written.
  await page.getByTestId('watch-flag').click();
  await expect(page.getByTestId('watch-status')).toHaveText('Paused.');
  await page.getByTestId('watch-note').fill('Keep the blocker back here.');
  await page.getByTestId('watch-note').blur();
  await expect(page.getByTestId('watch-copy')).toContainText('1 flagged');
  if (info.project.name === '720p') await axe(page, info, 'watch-board');

  // The other side's hand is in the panel; the board can show that side instead.
  await page.getByTestId('watch-flip').click();
  await expect(page.getByTestId('watch-flip')).toHaveText('Watch from Franky (A)’s side');

  await page.getByRole('button', { name: /Resume/ }).click();
  await page.getByRole('button', { name: /Skip to the end/ }).click();
  await expect(page.getByTestId('watch-status')).toContainText(/won on turn|draw/, {
    timeout: 150_000,
  });
  await expect(page.getByRole('button', { name: 'Watch it again' })).toBeVisible();
  // The flag outlives the end of the game.
  await expect(page.getByTestId('watch-copy')).toContainText('1 flagged');
});
