/**
 * Slice A of the owner's follow-up plan (2026-12-14): after a mulligan in a real game, the new
 * hand is shown in the same large layout as the first, and nothing starts until Play.
 */
import { expect, test, type Page } from '@playwright/test';
import { nextDecision, serveArt, startGame } from './game-support.ts';
import { axe } from './m9-support.ts';

const GAME = 'p1=training%3Afranky-base&p2=OP17-039-rocks%231&seed=7';
/** The hand as a spread over the dimmed board (the opening hand, or the new hand). */
const laidOut = (page: Page) => page.locator('.zone.spread.opening [data-handle]');
const handles = (page: Page) =>
  laidOut(page).evaluateAll((els) => els.map((e) => e.getAttribute('data-handle')));

async function toMulligan(page: Page) {
  await serveArt(page);
  await startGame(page, GAME);
  let k = await nextDecision(page);
  if (k === 'chooseFirst') {
    await page.locator('#first-btn').click();
    k = await nextDecision(page);
  }
  expect(k).toBe('mulligan');
  await expect(laidOut(page)).toHaveCount(5);
}

test('after Redraw the new hand is laid out large and the game waits for Play', async ({
  page,
}, info) => {
  await toMulligan(page);
  const before = await handles(page);
  const log = await page.locator('.log li, [data-testid="log"] li').count();
  await page.locator('#redraw-btn').click();

  // The new hand, in the same layout, with Play.
  expect(await nextDecision(page)).toBe('newHand');
  await expect(page.locator('.zone.spread.opening .spread-title')).toHaveText('Your new hand');
  await expect(laidOut(page)).toHaveCount(5);
  expect(await handles(page)).not.toEqual(before);
  await expect(page.getByTestId('mid-next')).toContainText('press Play to start');
  const play = page.locator('#play-hand-btn');
  await expect(play).toBeFocused();
  if (info.project.name === '720p') await axe(page, info, 'new-hand');

  // Nothing moves on while it waits: no Life placed, no turn begun.
  await page.waitForTimeout(1500);
  await expect(page.locator('#decision')).toHaveAttribute('data-kind', 'newHand');
  await expect(page.getByText('Turn 1', { exact: false }).first()).toBeHidden();
  expect(await page.locator('.log li, [data-testid="log"] li').count()).toBeLessThanOrEqual(
    log + 2,
  );

  // A card of the new hand can be read.
  await laidOut(page).first().click();
  await expect(page.locator('dialog.inspector, .dock')).toBeVisible();
  await page.keyboard.press('Escape');

  // Play starts the game.
  await play.click();
  await expect(page.locator('#decision')).not.toHaveAttribute('data-kind', 'newHand');
  await expect(page.locator('.zone.spread')).toHaveCount(0);
  const k = await nextDecision(page);
  expect(['main', 'block', 'counter', 'trigger']).toContain(k);
});

test('See the board puts the hand away and Show my hand brings it back', async ({ page }) => {
  await toMulligan(page);
  // The board behind is dimmed while the hand is the focus.
  await expect(page.locator('.spread-scrim')).toBeVisible();
  await expect(page.locator('#keep-btn')).toBeFocused();
  await page.getByRole('button', { name: 'See the board' }).click();
  await expect(page.locator('.zone.spread')).toHaveCount(0);
  // Keep and Redraw are still there, in the prompt on the board.
  await expect(page.locator('#keep-btn')).toBeVisible();
  await page.getByRole('button', { name: 'Show my hand' }).click();
  await expect(laidOut(page)).toHaveCount(5);
});

test('Enter presses Play; Keep starts the game at once with no hold', async ({ page }) => {
  await toMulligan(page);
  await page.keyboard.press('r');
  expect(await nextDecision(page)).toBe('newHand');
  await expect(page.locator('#play-hand-btn')).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(page.locator('#decision')).not.toHaveAttribute('data-kind', 'newHand');

  await toMulligan(page);
  await page.locator('#keep-btn').click();
  const k = await nextDecision(page);
  expect(k).not.toBe('newHand');
});
