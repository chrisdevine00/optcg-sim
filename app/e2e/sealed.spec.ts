/**
 * The OP-18 sealed event (owner, 2026-12-04): six packs opened one at a time, a 40-card deck built
 * from them (by hand and by suggestion) with the engine saying what is wrong, three rounds on the
 * six-colour Leader, and a finished round's result back on the event page.
 */
import { expect, test } from '@playwright/test';
import { playToEnd, serveArt, showCards } from './game-support.ts';
import { axe } from './m9-support.ts';

test('open packs, build a deck, and play the first round', async ({ page }, info) => {
  test.setTimeout(420_000);
  await serveArt(page);
  await page.goto('sealed');
  await expect(page.getByRole('heading', { level: 1, name: 'Sealed event' })).toBeFocused();
  await expect(
    page.getByRole('heading', { level: 2, name: 'How a sealed event is played' }),
  ).toBeVisible();
  await axe(page, info, 'sealed-start');

  // Rookie opponents, so the round ends quickly.
  await page.locator('select[name="sealed-tier"]').selectOption('rookie');
  await page.getByRole('button', { name: 'Get your six packs' }).click();

  // The packs open one at a time: twelve cards each.
  await expect(page.getByTestId('sealed-opened')).toHaveText('0 of 6 opened.');
  await page.getByRole('button', { name: 'Open pack' }).click();
  await expect(page.getByTestId('sealed-opened')).toHaveText('1 of 6 opened.');
  // The pack is torn open and its cards turned one by one (slice 17; slice17-packs.spec.ts);
  // here it is laid out whole.
  await showCards(page);
  await page.getByRole('button', { name: 'See the whole pack' }).click();
  await expect(page.locator('.sealed-pack').first().locator('.sealed-tile')).toHaveCount(12);
  // A card of the pack opens the inspector.
  await page.locator('.sealed-pack .sealed-face').first().click();
  await expect(page.locator('dialog.cd')).toBeVisible();
  await page.keyboard.press('Escape');
  await axe(page, info, 'sealed-packs');
  await page.getByRole('button', { name: 'Skip to the full pool' }).click();

  // Building: an empty deck is 40 short, in the engine's words, and the rounds cannot start.
  await expect(page.getByRole('heading', { level: 2, name: 'Build your deck' })).toBeVisible();
  await expect(page.getByTestId('sealed-size')).toContainText('0 / 40');
  await expect(page.getByTestId('sealed-issues')).toContainText('the deck needs exactly 40');
  const start = page.getByRole('button', { name: 'Start the rounds' });
  await expect(start).toBeDisabled();

  // By hand: a card of the pool goes to the deck, and comes back out.
  const first = page.getByTestId('sealed-pool').locator('.sealed-face').first();
  await first.click();
  await expect(page.getByTestId('sealed-size')).toContainText('1 / 40');
  await expect(page.getByTestId('sealed-deck').locator('li')).toHaveCount(1);
  await page.getByRole('button', { name: /^Remove one / }).click();
  await expect(page.getByTestId('sealed-size')).toContainText('0 / 40');

  // By suggestion: a legal 40, with the reasons in a line.
  await page.getByRole('button', { name: 'Suggest a deck' }).click();
  await expect(page.getByTestId('sealed-size')).toContainText('40 / 40');
  await expect(page.getByTestId('sealed-why')).toContainText('By cost,');
  await expect(page.getByTestId('sealed-issues')).toHaveCount(0);
  // One card too many is refused by the same check.
  await page.getByTestId('sealed-pool').locator('.sealed-face').first().click();
  await expect(page.getByTestId('sealed-issues')).toContainText('remove 1');
  await expect(start).toBeDisabled();
  await page
    .getByRole('button', { name: /^Remove one / })
    .first()
    .click();
  await expect(page.getByTestId('sealed-size')).toContainText('40 / 40');
  await axe(page, info, 'sealed-build');
  await start.click();

  // The rounds: three, the first one next.
  await expect(page.getByTestId('sealed-record')).toContainText('Record: 0-0');
  await expect(page.locator('.sealed-rounds > li')).toHaveCount(3);
  await axe(page, info, 'sealed-rounds');

  // The event survives a reload (it is saved in this browser).
  await page.reload();
  await expect(page.getByRole('link', { name: 'Play round 1' })).toBeVisible();

  // Round 1: a sealed game on the six-colour Leader, 40-card decks.
  await page.getByRole('link', { name: 'Play round 1' }).click();
  await expect(page.locator('#decision')).toBeVisible({ timeout: 20_000 });
  await expect(page.locator('[data-zone="my-row"].bc-leader')).toHaveAttribute(
    'data-card',
    'P-900',
  );
  await playToEnd(page);

  // Back on the event: the round has a result, and round 2 is next.
  await page.goto('sealed');
  const r1 = page.locator('.sealed-rounds li[data-round="1"]');
  await expect(r1.getByTestId('sealed-result')).toHaveText(/^(Won|Lost|Drawn)$/);
  await expect(page.getByTestId('sealed-record')).toContainText(/Record: (1-0|0-1|0-0-1)/);
  await expect(r1.getByRole('link', { name: /^Review/ })).toBeVisible();
  await expect(page.getByRole('link', { name: 'Play round 2' })).toBeVisible();
  // Their deck can be read once the round is played: 40 cards.
  await r1.getByRole('button', { name: /^Their deck/ }).click();
  const theirs = page.getByRole('dialog').locator('.pv-n');
  await expect(theirs.first()).toBeVisible();
  const n = (await theirs.allTextContents()).map((t) => parseInt(t, 10));
  expect(n.reduce((a, b) => a + b, 0)).toBe(40);
  await page.keyboard.press('Escape');

  // Between rounds the deck can be changed.
  await page.getByRole('button', { name: 'Change your deck' }).click();
  await expect(page.getByRole('heading', { level: 2, name: 'Change your deck' })).toBeVisible();
  await page.getByRole('button', { name: 'Use this deck' }).click();
  await expect(page.getByRole('link', { name: 'Play round 2' })).toBeVisible();
});

test('the event Leader is not offered outside a sealed event', async ({ page }) => {
  await serveArt(page);
  // An event that is not on this device: Play opens with your own deck, and the way to an event.
  await page.goto('./play?p1=sealed%3Anone%3Ar1%3Ame');
  await expect(page.getByTestId('side-mine')).toHaveAttribute('data-deck', 'training:franky-base');
  await page.getByRole('button', { name: 'Other ways to play' }).click();
  await expect(page.getByRole('link', { name: 'Sealed event' })).toHaveAttribute(
    'href',
    /\/sealed$/,
  );
});
