/**
 * Design revisions, slice 4 (owner, 2026-12-09; D4, D6): whose turn and which phase read at a
 * glance, with what the game waits on; what can be acted on gets a quiet outline in every phase
 * that waits on the player; the coach's pick is the one loud mark, only after a hint was asked;
 * "Hint outlines" in Settings turns the outlines off and stays off.
 */
import { expect, test, type Page } from '@playwright/test';
import { serveArt } from './game-support.ts';

const GAME = './play?p1=training%3Afranky-base&p2=OP17-039-rocks%231&opp=rookie&seed=7&start=1';

const ring = (page: Page, sel: string) =>
  page
    .locator(sel)
    .first()
    .evaluate((el) => {
      const cs = getComputedStyle(el);
      return {
        style: cs.outlineStyle,
        width: cs.outlineWidth,
        shadow: cs.boxShadow,
        pulse: getComputedStyle(el, '::after').animationName,
      };
    });

async function toMain(page: Page) {
  await serveArt(page);
  await page.goto(GAME);
  await expect(page.locator('#keep-btn')).toBeVisible({ timeout: 30_000 });
}

test('the midline says whose turn, which phase and what the game waits on', async ({ page }) => {
  await toMain(page);
  // The opening hand waits on you: its cards are outlined, and the line says what to do.
  await expect(page.locator('.bc.legal')).toHaveCount(5);
  await expect(page.getByTestId('mid-next')).toHaveText('Your move: keep or redraw');
  await page.locator('#keep-btn').click();
  await expect(page.locator('#endturn-btn')).toBeVisible({ timeout: 30_000 });
  await expect(page.locator('.turn-words.you .turn-plate')).toHaveText('Your turn');
  await expect(page.locator('.mid-turn')).toContainText('Turn 1');
  await expect(page.locator('.stepper li[aria-current="step"]')).toContainText('Main');
  await expect(page.locator('.board')).toHaveAttribute('data-phase', 'main');
  await expect(page.getByTestId('mid-next')).toHaveText('Your move: play, attack or end turn');
  // The plate is filled in your color, not text on the mat.
  const plate = await page
    .locator('.turn-plate')
    .evaluate((el) => getComputedStyle(el).backgroundColor);
  expect(plate).not.toBe('rgba(0, 0, 0, 0)');
});

test('legal cards get a quiet outline; the coach’s pick is the spotlight, only when asked', async ({
  page,
}) => {
  await toMain(page);
  await page.locator('#keep-btn').click();
  await expect(page.locator('#endturn-btn')).toBeVisible({ timeout: 30_000 });
  const quiet = await ring(page, '.bc.legal');
  expect(quiet.style).toBe('solid');
  // (1.5 px: one on a screen of whole pixels. Lighter outlines, owner, 2026-12-26.)
  expect(parseFloat(quiet.width)).toBeLessThan(2);
  // No light around it any more, and it does not pulse.
  expect(quiet.shadow).toBe('none');
  expect(quiet.pulse).toBe('none');
  // Nothing is marked for you until you ask (D4: no automatic combo mark either).
  await expect(page.locator('.bc.pick')).toHaveCount(0);
  await expect(page.locator('.board', { hasText: 'Free Stage' })).toHaveCount(0);
  await page.locator('#coach-hint').click();
  await page.getByRole('button', { name: /Ask for a hint/ }).click();
  await expect(page.locator('.bc.pick')).toHaveCount(1, { timeout: 30_000 });
  await expect(page.locator('.bc.pick')).toContainText('Coach’s pick');
  const loud = await ring(page, '.bc.pick');
  expect(loud.width).toBe('3px');
  expect(loud.shadow).not.toBe('none');
});

test('Hint outlines can be switched off in Settings and stay off', async ({ page }) => {
  await serveArt(page);
  await page.goto('./settings');
  const group = page.getByRole('group', { name: 'Hint outlines' });
  await expect(group.getByRole('radio', { name: 'On' })).toBeChecked();
  await group.getByRole('radio', { name: 'Off' }).check();
  await page.reload();
  await expect(
    page.getByRole('group', { name: 'Hint outlines' }).getByRole('radio', { name: 'Off' }),
  ).toBeChecked();
  await page.goto(GAME);
  await expect(page.locator('#keep-btn')).toBeVisible({ timeout: 30_000 });
  await page.locator('#keep-btn').click();
  await expect(page.locator('#endturn-btn')).toBeVisible({ timeout: 30_000 });
  await expect(page.locator('.bc.legal').first()).toBeVisible();
  expect((await ring(page, '.bc.legal')).style).toBe('none');
  await expect(page.locator('.bc.legal > .glyph').first()).toBeHidden();
  // The keyboard focus ring is not a hint: it stays.
  await page.locator('.bc.legal').first().focus();
  await page.keyboard.press('ArrowRight');
  await page.keyboard.press('ArrowLeft');
  // The turn and phase are still told.
  await expect(page.locator('.turn-plate')).toHaveText('Your turn');
});
