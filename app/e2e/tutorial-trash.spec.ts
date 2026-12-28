/**
 * M7-R4: t1 asks the player to tap every zone. The trash opened before the others is laid out on the
 * mat and never covers the step (its words and Next); Escape puts it away even after focus has left it.
 */
import { expect, test } from '@playwright/test';
import { covered } from './game-support.ts';
import { card, fresh, hand, next } from './tutorial-support.ts';

test.beforeEach(async ({ page }) => {
  await fresh(page);
});

test('t1: the trash opened first never covers the step, and Escape puts it away', async ({
  page,
}) => {
  await page.goto('./tutorial?restart=1');
  await expect(card(page)).toHaveAttribute('data-step', 't1-zones', { timeout: 20_000 });
  await page.locator('[data-zid="trash"]').click();
  const close = page.locator('#trash-close');
  await expect(close).toBeVisible();
  await expect
    .poll(() => covered(page, ['.g-title', '.g-prompt', '.g-actions button']))
    .toEqual([]);
  await page.keyboard.press('Escape');
  await expect(close).toHaveCount(0);
  for (const z of ['donDeck', 'life', 'deck', 'stage'])
    await page.locator(`[data-zid="${z}"]`).click();
  await page.locator('[data-zid="costArea"] .rowbtn').click();
  await page.locator('[data-zone="my-row"].bc-leader').click();
  await page.locator('[data-zone="my-chars"][data-item]').first().click();
  await hand(page, 'Jinbe').click();
  await next(page);
  await expect(card(page)).toHaveAttribute('data-step', 't2-first-turn');
});
