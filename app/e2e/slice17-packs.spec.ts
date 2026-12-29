/**
 * The sealed packs (slice 17; the owner's review of 2026-12-15): the next pack is in frame, sealed,
 * until Open pack is pressed; it is torn open and its cards turned one at a time, the top one always
 * the one that is thrown; after the last card Next pack brings the next one in, sealed; a card above
 * Rare gathers light and bursts; and there is a way to skip to the full pool.
 */
import { expect, test, type Page } from '@playwright/test';
import { serveArt, showCards } from './game-support.ts';
import { axe } from './m9-support.ts';
import { drag, mid } from './support/drag.ts';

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

const openPack = (page: Page) => page.getByRole('button', { name: 'Open pack' });
/** To the last card. A press while a card gathers light turns it instead, so the count leads. */
async function toLast(page: Page) {
  await expect(async () => {
    if (!(await count(page).textContent())?.includes('Card 12 of 12')) {
      await page.keyboard.press('ArrowRight');
      throw new Error('not yet');
    }
  }).toPass({ intervals: [20], timeout: 30_000 });
  // The last card is face up (its name is said) before the button moves on.
  await expect(page.getByTestId('pack-card').locator('.pk-rarity')).toBeVisible();
}

test('each of the six packs is opened by its button, then its cards turn forward and back', async ({
  page,
}, info) => {
  test.setTimeout(180_000);
  await packs(page);
  await expect(page.locator('.pk-row li')).toHaveCount(6);
  for (let n = 1; n <= 6; n++) {
    // In frame and sealed: nothing is opened until the button is pressed.
    await expect(opening(page)).toHaveAttribute('data-phase', 'sealed');
    await expect(page.getByRole('heading', { name: `Pack ${n} of 6` })).toBeVisible();
    await expect(page.getByTestId('sealed-opened')).toHaveText(`${n - 1} of 6 opened.`);
    await expect(count(page)).toHaveCount(0);
    await expect(openPack(page)).toBeFocused();
    await openPack(page).click();
    await expect(page.getByTestId('sealed-opened')).toHaveText(`${n} of 6 opened.`);
    if (n === 1) {
      // Left alone, the tear ends by itself and the first card is in hand.
      await expect(opening(page)).toHaveAttribute('data-phase', 'cards', { timeout: 15_000 });
    } else {
      await showCards(page);
    }
    await expect(count(page)).toHaveText('Card 1 of 12');
    const next = page.getByRole('button', { name: 'Next card' });
    const prev = page.getByRole('button', { name: 'Previous card' });
    await expect(next).toBeFocused();
    await expect(prev).toBeDisabled();
    if (n === 1) {
      const name = page.getByTestId('pack-card').locator('b');
      const first = (await name.textContent())!;
      // Forward and back, by button and by arrow key.
      await next.click();
      await expect(count(page)).toHaveText('Card 2 of 12');
      await prev.click();
      await expect(count(page)).toHaveText('Card 1 of 12');
      await expect(name).toHaveText(first);
      await next.focus();
      await page.keyboard.press('ArrowRight');
      await expect(count(page)).toHaveText('Card 2 of 12');
      await page.keyboard.press('ArrowRight');
      await expect(count(page)).toHaveText('Card 3 of 12');
      await page.keyboard.press('ArrowLeft');
      await expect(count(page)).toHaveText('Card 2 of 12');
      // The card in hand can be read.
      await page.waitForTimeout(700);
      await opening(page).locator('.pk-card').click();
      await expect(page.locator('dialog.inspector')).toBeVisible();
      await page.keyboard.press('Escape');
      await expect(page.locator('dialog.inspector')).toBeHidden();
      if (info.project.name === '720p') await axe(page, info, 'pack-opening');
      // From the card itself too: the keys go on working once it has been thrown aside.
      await opening(page).locator('.pk-card').focus();
      await page.keyboard.press('ArrowRight');
      await expect(next).toBeFocused();
    }
    await toLast(page);
    // After the last card the same button brings in the next pack, or goes on to the builder.
    await page.getByRole('button', { name: n < 6 ? 'Next pack' : 'Build your deck' }).click();
  }
  await expect(page.getByRole('heading', { level: 2, name: 'Build your deck' })).toBeVisible();
  await expect(opening(page)).toHaveCount(0);
});

test('a press on "Show the cards" as the tear ends by itself does not skip the first card', async ({
  page,
}) => {
  await packs(page);
  // Press the button in the very moment it turns from "Show the cards" into "Next card".
  await opening(page).evaluate((el) => {
    new MutationObserver((_, o) => {
      if (el.getAttribute('data-phase') !== 'cards') return;
      o.disconnect();
      el.querySelector<HTMLButtonElement>('.pk-controls .btn.primary')!.click();
      el.setAttribute('data-pressed', 'yes');
    }).observe(el, { attributes: true, attributeFilter: ['data-phase'] });
  });
  await openPack(page).click();
  await expect(opening(page)).toHaveAttribute('data-pressed', 'yes', { timeout: 15_000 });
  await expect(count(page)).toHaveText('Card 1 of 12');
  // A moment later it is Next card like any other.
  await page.getByRole('button', { name: 'Next card' }).click();
  await expect(count(page)).toHaveText('Card 2 of 12');
});

test('the card that is thrown aside is the one that was on top', async ({ page }) => {
  await packs(page);
  await openPack(page).click();
  await showCards(page);
  const slots = opening(page).locator('.pk-slot');
  await expect(slots.first()).toHaveAttribute('data-state', 'top');
  await page.waitForTimeout(900);
  await page.getByRole('button', { name: 'Next card' }).click();
  // Mid-throw: the first card is over every other one and on its way; the second has not left.
  const where = () =>
    slots.evaluateAll((els) =>
      els.slice(0, 2).map((el) => ({
        z: Number(getComputedStyle(el).zIndex),
        x: new DOMMatrix(getComputedStyle(el).transform).m41,
      })),
    );
  await expect.poll(async () => (await where())[0]!.x).toBeGreaterThan(100);
  const [thrown, second] = await where();
  expect(thrown!.z).toBeGreaterThan(second!.z);
  expect(Math.abs(second!.x)).toBeLessThan(10);
});

test('every card is face up: the next one shows as soon as the top one is moved', async ({
  page,
}) => {
  await packs(page);
  await openPack(page).click();
  await showCards(page);
  await page.waitForTimeout(700);
  const slots = opening(page).locator('.pk-slot');
  // The card back is seen only while the pile spins as it lands; then every card is face up.
  await expect(opening(page).locator('.pk-spot[data-spin]')).toHaveCount(0);
  await expect(opening(page).locator('.pk-back')).toBeHidden();
  const r = (await slots.first().boundingBox())!;
  await page.mouse.move(r.x + r.width / 2, r.y + r.height / 2);
  await page.mouse.down();
  await page.mouse.move(r.x + r.width / 2 + 60, r.y + r.height / 2, { steps: 5 });
  // Where the top card has left the pile, the second card's face is what is there.
  const under = await page.evaluate(
    ([x, y]) =>
      [...document.querySelectorAll('.pk-slot')]
        .map((el, i) => ({
          i,
          z: Number(getComputedStyle(el).zIndex),
          b: el.getBoundingClientRect(),
        }))
        .filter(({ b }) => b.left <= x! && b.right >= x! && b.top <= y! && b.bottom >= y!)
        .sort((a, b) => b.z - a.z)[0]?.i,
    [r.x + 12, r.y + r.height / 2],
  );
  expect(under).toBe(1);
  await expect(slots.nth(1).locator('.pk-front')).toBeVisible();
  // A small pull, quick but held still before it is let go, springs back onto the pile.
  await page.waitForTimeout(200);
  await page.mouse.up();
  await expect(count(page)).toHaveText('Card 1 of 12');
  // The pile is a short stack: its last card lies within a few pixels of its first.
  await page.waitForTimeout(700);
  const last = (await slots.last().boundingBox())!;
  const first = (await slots.first().boundingBox())!;
  expect(Math.abs(last.y - first.y)).toBeLessThan(10);
  expect(Math.abs(last.x - first.x)).toBeLessThan(6);
});

test('a card let go of outside the pile is let go of: it does not follow the mouse after', async ({
  page,
}) => {
  await packs(page);
  await openPack(page).click();
  await showCards(page);
  await page.waitForTimeout(700);
  const card = opening(page).locator('.pk-card');
  const r = (await card.boundingBox())!;
  const left = () => card.evaluate((el) => new DOMMatrix(getComputedStyle(el).transform).m41);
  // Pressed near its edge, pulled off it in one quick move, and let go there.
  await page.mouse.move(r.x + r.width - 4, r.y + 150);
  await page.mouse.down();
  await page.mouse.move(r.x + r.width + 30, r.y + 150);
  await page.mouse.up();
  await page.mouse.move(r.x + 40, r.y + 150, { steps: 6 });
  await expect(card).not.toHaveClass(/held/);
  await expect.poll(async () => Math.abs(await left())).toBeLessThan(1);
  // And one that leaves by the keyboard in the middle of a drag leaves nothing behind either.
  await page.mouse.down();
  await page.mouse.move(r.x + 80, r.y + 150, { steps: 4 });
  await page.getByRole('button', { name: 'Next card' }).focus();
  await page.keyboard.press('ArrowRight');
  await expect(count(page)).toHaveText('Card 2 of 12');
  await page.mouse.move(r.x + 160, r.y + 150, { steps: 4 });
  await page.mouse.up();
  await expect(card).not.toHaveClass(/held/);
  await expect.poll(async () => Math.abs(await left())).toBeLessThan(1);
});

test.describe('by finger', () => {
  test.use({ hasTouch: true });
  // Chromium takes the click from the tap that follows a fling. (On Linux, now and then; not in a
  // Mac's Chromium, so this asks what prevents it: no move of a thrown card is left to the browser.)
  test('a card thrown at speed is no fling, and the next tap counts', async ({ page }) => {
    await packs(page);
    await openPack(page).click();
    await showCards(page);
    await page.waitForTimeout(700);
    await page.evaluate(() => {
      const moves: boolean[] = [];
      Object.assign(window, { moves });
      window.addEventListener('touchmove', (e) => {
        if (document.querySelector('.pk-card.held')) moves.push(e.defaultPrevented);
      });
    });
    const at = mid((await opening(page).locator('.pk-card').boundingBox())!);
    const d = await drag(page, at, { x: at.x - 150, y: 5 }, { touch: true });
    await d.up();
    await expect(count(page)).toHaveText('Card 2 of 12');
    const moves = await page.evaluate(() => (window as unknown as { moves: boolean[] }).moves);
    expect(moves.length).toBeGreaterThan(3);
    expect(moves).not.toContain(false);
    await page.getByRole('button', { name: 'Previous card' }).tap();
    await expect(count(page)).toHaveText('Card 1 of 12');
  });
});

test('the last two cards are the foils, each in its own finish; the first ten have none', async ({
  page,
}) => {
  await packs(page);
  await openPack(page).click();
  await showCards(page);
  const foil = opening(page).locator('.pk-card .pk-holo');
  for (let i = 1; i <= 12; i++) {
    await expect(count(page)).toHaveText(`Card ${i} of 12`);
    await expect(foil).toHaveCount(i > 10 ? 1 : 0);
    if (i === 12) break;
    await expect(async () => {
      await page.keyboard.press('ArrowRight');
      await expect(count(page)).toHaveText(`Card ${i + 1} of 12`, { timeout: 300 });
    }).toPass();
  }
});

test('a card above Rare gathers light, then lands with its rarity', async ({ page }) => {
  await packs(page);
  // The second card of the first pack, made a Secret Rare.
  await page.evaluate(() => {
    const key = 'optcg.sealed.v1';
    const saved = JSON.parse(localStorage.getItem(key)!);
    const event = (Array.isArray(saved) ? saved : saved.events)[0];
    event.packs[0][1] = 'OP18-118';
    // In its own printing: an event that can hold alternate arts may name it as one.
    event.alternates = false;
    localStorage.setItem(key, JSON.stringify(saved));
  });
  await page.reload();
  await openPack(page).click();
  await showCards(page);
  await page.waitForTimeout(900);
  await page.getByRole('button', { name: 'Next card' }).click();
  // Asking again while it gathers lets it go now, and does not skip it.
  await expect(opening(page).locator('.pk-card[data-charging]')).toBeVisible();
  await page.keyboard.press('ArrowRight');
  await expect(page.locator('.pk-word')).toBeVisible();
  await expect(page.locator('.pk-word')).toHaveText('Secret Rare');
  await expect(count(page)).toHaveText('Card 2 of 12');
  await expect(page.getByTestId('pack-card')).toContainText('Secret Rare');
});

test('skip to the full pool, from the sealed pack and from the cards', async ({ page }) => {
  await packs(page);
  await page.getByRole('button', { name: 'Skip to the full pool' }).click();
  await expect(page.getByRole('heading', { level: 2, name: 'Build your deck' })).toBeVisible();
  await expect(page.getByTestId('sealed-pool').locator('.sealed-face').first()).toBeVisible();

  // A new event: from the cards this time, and the pack is laid out whole on the way.
  page.once('dialog', (d) => void d.accept());
  await page.getByRole('button', { name: 'Leave this event' }).click();
  await page.getByRole('button', { name: 'Get your six packs' }).click();
  await openPack(page).click();
  await showCards(page);
  await page.getByRole('button', { name: 'See the whole pack' }).click();
  // The next pack waits, sealed, over the one that was opened.
  await expect(opening(page)).toHaveAttribute('data-phase', 'sealed');
  await expect(page.locator('.sealed-pack').first().locator('.sealed-tile')).toHaveCount(12);
  await openPack(page).click();
  await showCards(page);
  await page.getByRole('button', { name: 'Skip to the full pool' }).click();
  await expect(page.getByRole('heading', { level: 2, name: 'Build your deck' })).toBeVisible();
});

for (const how of ['reduced motion', 'Calm'] as const)
  test(`${how}: the pack is a still and the cards turn with nothing moving`, async ({ page }) => {
    if (how === 'reduced motion') await page.emulateMedia({ reducedMotion: 'reduce' });
    else await page.addInitScript(() => window.localStorage.setItem('optcg.fx.v1', 'calm'));
    await packs(page);
    await expect(opening(page)).toHaveAttribute('data-gl', 'off');
    await expect(opening(page).locator('.pk-still')).toBeVisible();
    await openPack(page).click();
    await expect(opening(page)).toHaveAttribute('data-phase', 'cards');
    await expect(count(page)).toHaveText('Card 1 of 12');
    expect(await moving(page)).toBe(0);
    await page.getByRole('button', { name: 'Next card' }).click();
    await expect(count(page)).toHaveText('Card 2 of 12');
    expect(await moving(page)).toBe(0);
    // Each card is simply there, face up, where it lies.
    const card = opening(page).locator('.pk-card');
    expect(await card.evaluate((el) => getComputedStyle(el).transform)).toBe('none');
    await expect(card.locator('.pk-front')).toBeVisible();
    await page.screenshot({ path: test.info().outputPath('still.png') });
  });

test('a drag or a throw never opens the card; a tap does (owner, 2026-12-17)', async ({ page }) => {
  await packs(page);
  await openPack(page).click();
  await showCards(page);
  await expect(opening(page).locator('.pk-spot[data-spin]')).toHaveCount(0);
  const card = opening(page).locator('.pk-card');
  const dialog = page.locator('dialog[open]');
  // A short pull that springs back.
  let r = (await card.boundingBox())!;
  await page.mouse.move(r.x + r.width / 2, r.y + r.height / 2);
  await page.mouse.down();
  await page.mouse.move(r.x + r.width / 2 + 40, r.y + r.height / 2, { steps: 5 });
  await page.mouse.up();
  await page.waitForTimeout(400);
  await expect(dialog).toHaveCount(0);
  // A throw.
  r = (await card.boundingBox())!;
  await page.mouse.move(r.x + r.width / 2, r.y + r.height / 2);
  await page.mouse.down();
  await page.mouse.move(r.x + r.width / 2 + 300, r.y + r.height / 2 - 30, { steps: 4 });
  await page.mouse.up();
  await expect(count(page)).toHaveText('Card 2 of 12');
  await page.waitForTimeout(400);
  await expect(dialog).toHaveCount(0);
  // A tap.
  await card.click();
  await expect(dialog).toHaveCount(1);
});
