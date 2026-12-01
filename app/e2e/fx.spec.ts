/**
 * Effects (owner, 2026-11-30): foil on rare cards, bursts when things happen, the tutorial's
 * success moments. They are decoration: hidden from assistive technology, never in the way of a
 * click, and off entirely under reduced motion or the Calm setting.
 */
import { expect, test } from '@playwright/test';
import { chooseAttack, nextDecision, startGame } from './game-support.ts';

const LATE = 'scenario=late&seed=7&speed=4';
const hasFx = (page: import('@playwright/test').Page) =>
  page.evaluate(() => document.documentElement.classList.contains('fx'));

test('effects are on by default; a hit on their Leader bursts on their Life, out of the way', async ({
  page,
}) => {
  await startGame(page, LATE);
  expect(await hasFx(page)).toBe(true);
  // Leaders and Super Rares carry foil; it is drawn by the stylesheet, not by an element.
  await expect(page.locator('[data-zone="my-row"].bc-leader .face')).toHaveAttribute(
    'data-foil',
    'holo',
  );
  expect(await nextDecision(page)).toBe('main');
  const life = async () =>
    Number(
      /(\d+) cards?/.exec(
        (await page.locator('[data-zone="opp-row"].z.life').textContent()) ?? '',
      )?.[1],
    );
  const before = await life();
  // Attack their Leader until a hit lands (a Blocker or a Counter may stop the first).
  for (let i = 0; i < 4 && (await life()) === before; i++) {
    const attacker = page.locator('[data-glyph="attack"]').first();
    if (!(await attacker.count())) break;
    await attacker.click();
    await chooseAttack(page);
    const leader = page.locator('[data-zone="opp-row"].bc-leader[data-glyph="target"]');
    if (!(await leader.count())) {
      await page.keyboard.press('Escape');
      break;
    }
    await leader.click();
    await page.locator('#bar-confirm').click();
    await nextDecision(page);
  }
  test.skip((await life()) === before, 'no hit landed in this position');
  const burst = page.locator('.fx-burst.fx-life');
  await expect(burst.first().locator('span')).toHaveAttribute('data-t', /Life/);
  // Decoration: hidden from assistive technology, and it takes no pointer events.
  await expect(page.locator('.fx-layer')).toHaveAttribute('aria-hidden', 'true');
  expect(await page.locator('.fx-layer').evaluate((e) => getComputedStyle(e).pointerEvents)).toBe(
    'none',
  );
  // It is gone again on its own.
  await expect(burst).toHaveCount(0, { timeout: 5000 });
});

test('reduced motion: no effects class, so nothing moves and no burst is drawn', async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await startGame(page, LATE);
  expect(await hasFx(page)).toBe(false);
  // The still sheen stays (it does not move).
  expect(await page.evaluate(() => document.documentElement.dataset.fx)).toBe('full');
});

test('Settings, Effects: Calm turns everything off and is remembered', async ({ page }) => {
  await page.goto('./settings');
  await expect(page.getByRole('radio', { name: /^Full \(foil/ })).toBeChecked();
  await page.getByRole('radio', { name: /^Calm/ }).check();
  expect(await hasFx(page)).toBe(false);
  expect(await page.evaluate(() => window.localStorage.getItem('optcg.fx.v1'))).toBe('calm');
  await page.reload();
  expect(await hasFx(page)).toBe(false);
  expect(await page.evaluate(() => document.documentElement.dataset.fx)).toBe('calm');
  await expect(page.getByRole('radio', { name: /^Calm/ })).toBeChecked();
});

test('the tutorial: a progress bar, and a completed step says so, big', async ({ page }) => {
  await page.goto('./tutorial?restart=1');
  const card = page.getByTestId('tutorial-card');
  await expect(card).toBeVisible({ timeout: 20_000 });
  await expect(card.locator('.tut-steps li')).toHaveCount(8);
  await expect(card.locator('.tut-steps li[data-state="now"]')).toHaveCount(1);
  // The lit zones pulse for as long as they are lit.
  const lit = page.locator('[data-tutorial-lit]').first();
  expect(await lit.evaluate((e) => getComputedStyle(e).animationIterationCount)).toBe('infinite');
  // Visit the nine zones: the step completes.
  for (let i = 0; i < 12; i++) {
    const next = page.locator('[data-tutorial-lit]').first();
    if (!(await next.count()) || (await page.getByTestId('tutorial-done').count())) break;
    await next.click();
  }
  await expect(page.getByTestId('tutorial-done')).toBeVisible();
  await expect(card).toHaveAttribute('data-done', '');
  await expect(card.locator('.tut-success')).toContainText('Step complete');
  await expect(card.locator('.tut-steps li[data-state="done"]')).toHaveCount(1);
  // The big "well done" is decoration and never blocks the Next button.
  await expect(page.locator('.tut-burst')).toHaveAttribute('aria-hidden', 'true');
  await page.getByTestId('tutorial-next').click();
  await expect(card).toHaveAttribute('data-step', 't2-first-turn');
});
