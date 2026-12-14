/**
 * Slice 17 (owner's design revisions, 2026-12-09): each of the six sealed packs opens with the
 * rip, its cards can be flipped forward and back, and there is a way to skip to the full pool.
 */
import { expect, test, type Page } from '@playwright/test';
import { serveArt } from './game-support.ts';
import { axe } from './m9-support.ts';

const moving = (page: Page) =>
  page.evaluate(
    () =>
      // Animations only: a button's color fading after a press is a transition, not movement.
      document
        .getAnimations()
        .filter((a) => a.playState === 'running' && a.constructor.name === 'CSSAnimation').length,
  );

async function packs(page: Page) {
  await serveArt(page);
  await page.goto('sealed');
  await page.getByRole('button', { name: 'Get your six packs' }).click();
  await expect(page.getByTestId('sealed-opened')).toHaveText('0 of 6 opened.');
}
const opening = (page: Page) => page.getByTestId('pack-opening');
const count = (page: Page) => page.getByTestId('pack-count');

test('each of the six packs is ripped open, then its cards turn forward and back', async ({
  page,
}, info) => {
  test.setTimeout(120_000);
  await packs(page);
  await expect(page.locator('.pk-row li')).toHaveCount(6);
  await page.getByRole('button', { name: 'Open pack 1' }).click();
  for (let n = 1; n <= 6; n++) {
    // The rip: the sealed wrapper, moving, with the cards not yet shown.
    await expect(opening(page)).toHaveAttribute('data-phase', 'rip');
    await expect(opening(page).locator('.pk-wrap:not(.torn)')).toBeVisible();
    await expect(page.getByTestId('sealed-opened')).toHaveText(`${n} of 6 opened.`);
    await expect(count(page)).toHaveCount(0);
    if (n === 1) {
      expect(await moving(page)).toBeGreaterThan(0);
      // Left alone, the rip ends by itself and the first card is in hand.
      await expect(opening(page)).toHaveAttribute('data-phase', 'cards', { timeout: 4000 });
    } else {
      await page.getByRole('button', { name: 'Show the cards' }).click();
    }
    await expect(opening(page).locator('.pk-wrap.torn')).toBeVisible();
    await expect(count(page)).toHaveText('Card 1 of 12');
    const next = page.getByRole('button', { name: 'Next card' });
    const prev = page.getByRole('button', { name: 'Previous card' });
    await expect(next).toBeFocused();
    await expect(prev).toBeDisabled();
    if (n === 1) {
      const first = await page.getByTestId('pack-card').innerText();
      // Forward and back, by button and by arrow key.
      await next.click();
      await expect(count(page)).toHaveText('Card 2 of 12');
      await prev.click();
      await expect(count(page)).toHaveText('Card 1 of 12');
      expect(await page.getByTestId('pack-card').innerText()).toBe(first);
      await next.focus();
      await page.keyboard.press('ArrowRight');
      await page.keyboard.press('ArrowRight');
      await expect(count(page)).toHaveText('Card 3 of 12');
      await page.keyboard.press('ArrowLeft');
      await expect(count(page)).toHaveText('Card 2 of 12');
      // The card in hand can be read.
      await opening(page).locator('.pk-card').click();
      await expect(page.locator('dialog.inspector')).toBeVisible();
      await page.keyboard.press('Escape');
      await expect(page.locator('dialog.inspector')).toBeHidden();
      if (info.project.name === '720p') await axe(page, info, 'pack-opening');
      await next.focus();
      for (let i = 2; i < 12; i++) await page.keyboard.press('ArrowRight');
    } else {
      for (let i = 1; i < 12; i++) await page.keyboard.press('ArrowRight');
    }
    await expect(count(page)).toHaveText('Card 12 of 12');
    // After the last card the same button opens the next pack, or goes on to the builder.
    await page
      .getByRole('button', { name: n < 6 ? `Open pack ${n + 1}` : 'Build your deck' })
      .click();
  }
  await expect(page.getByRole('heading', { level: 2, name: 'Build your deck' })).toBeVisible();
  await expect(opening(page)).toHaveCount(0);
});

test('skip to the full pool, from the rip and from the cards', async ({ page }) => {
  await packs(page);
  await page.getByRole('button', { name: 'Open pack 1' }).click();
  await expect(opening(page)).toHaveAttribute('data-phase', 'rip');
  await page.getByRole('button', { name: 'Skip to the full pool' }).click();
  await expect(page.getByRole('heading', { level: 2, name: 'Build your deck' })).toBeVisible();
  await expect(page.getByTestId('sealed-pool').locator('.sealed-face').first()).toBeVisible();

  // A new event: from the cards this time, and the pack is laid out whole on the way.
  page.once('dialog', (d) => void d.accept());
  await page.getByRole('button', { name: 'Leave this event' }).click();
  await page.getByRole('button', { name: 'Get your six packs' }).click();
  await page.getByRole('button', { name: 'Open pack 1' }).click();
  await page.getByRole('button', { name: 'Show the cards' }).click();
  await page.getByRole('button', { name: 'See the whole pack' }).click();
  await expect(opening(page)).toHaveCount(0);
  await expect(page.locator('.sealed-pack').first().locator('.sealed-tile')).toHaveCount(12);
  await page.getByRole('button', { name: 'Open pack 2' }).click();
  await page.getByRole('button', { name: 'Show the cards' }).click();
  await page.getByRole('button', { name: 'Skip to the full pool' }).click();
  await expect(page.getByRole('heading', { level: 2, name: 'Build your deck' })).toBeVisible();
});

for (const how of ['reduced motion', 'Calm'] as const)
  test(`${how}: the pack is shown torn and the cards turn with nothing moving`, async ({
    page,
  }) => {
    if (how === 'reduced motion') await page.emulateMedia({ reducedMotion: 'reduce' });
    else await page.addInitScript(() => window.localStorage.setItem('optcg.fx.v1', 'calm'));
    await packs(page);
    await page.getByRole('button', { name: 'Open pack 1' }).click();
    await expect(opening(page)).toHaveAttribute('data-phase', 'cards');
    await expect(opening(page).locator('.pk-wrap.torn')).toBeVisible();
    await expect(count(page)).toHaveText('Card 1 of 12');
    expect(await moving(page)).toBe(0);
    await page.getByRole('button', { name: 'Next card' }).click();
    await expect(count(page)).toHaveText('Card 2 of 12');
    expect(await moving(page)).toBe(0);
    expect(
      await opening(page)
        .locator('.pk-card')
        .evaluate((el) => getComputedStyle(el).animationName),
    ).toBe('none');
  });
