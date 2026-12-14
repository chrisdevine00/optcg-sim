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
  // Watch opens stopped (follow-up slice B): Play runs it.
  await panel.getByRole('button', { name: 'Play', exact: true }).click();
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

test('slice 14: half speed by default; the move and its reason are on the board; Next move and Export are named controls', async ({
  page,
}) => {
  test.setTimeout(120_000);
  await serveArt(page);
  await page.goto(GAME);
  const panel = page.getByTestId('watch-panel');
  await expect(panel).toBeVisible({ timeout: 30_000 });
  // The slower pace is the default, and "Step" is no longer a speed.
  const pace = panel.getByRole('radiogroup', { name: 'Pace' });
  await expect(pace.getByRole('radio')).toHaveText(['0.5×', '1×', '2×', '4×']);
  await expect(pace.getByRole('radio', { name: '0.5×' })).toBeChecked();
  await expect(panel.getByText('Step', { exact: true })).toHaveCount(0);

  // Watch opens stopped (follow-up slice B): no move is made until Next move or Play.
  const next = page.getByTestId('watch-next');
  await expect(next).toContainText('Next move');
  await expect(page.getByTestId('watch-status')).toHaveText(
    'Stopped before the first move. Press Next move to see one move, or Play.',
  );
  await page.waitForTimeout(1500);
  await expect(page.getByTestId('watch-list').locator('li')).toHaveCount(0);
  // One press: the game sets up and makes its first move, then stops again.
  await next.click();
  await expect(page.getByTestId('watch-list').locator('li')).not.toHaveCount(0, {
    timeout: 30_000,
  });
  await expect(page.getByTestId('watch-status')).toHaveText('Stopped before the next move.', {
    timeout: 30_000,
  });
  const count = await page.getByTestId('watch-list').locator('li').count();
  await next.click();
  await expect
    .poll(() => page.getByTestId('watch-list').locator('li').count(), { timeout: 30_000 })
    .toBeGreaterThan(count);
  await expect(page.getByTestId('watch-status')).toHaveText('Stopped before the next move.', {
    timeout: 30_000,
  });

  // The latest move and its reason are on the board's midline, in view with the board, and the
  // same reason leads the rail without scrolling.
  const claim = (await panel.locator('.watch-claim').textContent()) ?? '';
  expect(claim.length).toBeGreaterThan(0);
  const mid = page.locator('.midline');
  await expect(mid.locator('.mid-right')).toHaveText(claim);
  await expect(mid.locator('.mid-left .vis')).not.toBeEmpty();
  await expect(mid).toBeInViewport({ ratio: 1 });
  // (A long reason can run past its box at 720p; its start is always on screen.)
  await expect(panel.locator('.watch-claim')).toBeInViewport({ ratio: 0.5 });
  // The reason comes before the other side's hand in the rail.
  const order = await panel.evaluate((el) => {
    const d = el.querySelector('.watch-detail')!;
    const h = el.querySelector('.watch-hand')!;
    return !!(d.compareDocumentPosition(h) & Node.DOCUMENT_POSITION_FOLLOWING);
  });
  expect(order).toBe(true);

  // Play goes back to the pace that was chosen.
  await panel.getByRole('button', { name: 'Play', exact: true }).click();
  await expect(pace.getByRole('radio', { name: '0.5×' })).toBeChecked();

  // Export has its own heading and says what it is.
  const foot = panel.getByRole('contentinfo').or(panel.locator('.watch-foot'));
  await expect(foot.getByRole('heading', { name: 'Export' })).toBeVisible();
  const dl = page.waitForEvent('download');
  await page.getByTestId('watch-export').click();
  expect((await dl).suggestedFilename()).toMatch(/^watch-\d+\.json$/);
  await expect(panel.getByText('Download game')).toHaveCount(0);
});
