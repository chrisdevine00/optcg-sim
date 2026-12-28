/**
 * The card detail that comes with the mouse over a card (owner, 2026-12-28): the wheel scrolls its text,
 * with the pointer on the card or on the detail, an arrow says that there is more, and a corner pulled
 * from there makes it larger, keeps it, and is the size of every detail after it. And what the mat's bar
 * says of an Event [Counter]: why it cannot be used, which DON!! to return, and that the attack fails.
 */
import { expect, test, type Page } from '@playwright/test';
import { nextDecision, startGame } from './game-support.ts';
import { mid } from './support/drag.ts';
import { box, inside, matGame, openMat } from './support/mat.ts';

const LATE = 'scenario=late&seed=7&speed=4';
const GIANT = 'OP09-078';
const HAND = '.mc[data-zone="hand"]';
const DESKTOP = { width: 1280, height: 800 };
const SIZES = [
  ['a small desktop', DESKTOP],
  ['a desktop', { width: 1440, height: 900 }],
  ['an iPad with a mouse', { width: 1194, height: 790 }],
] as const;

test.beforeEach(({ page: _page }, info) => {
  test.skip(info.project.name !== '720p', 'sets its own sizes: one run is enough');
});

const many = (n: number) => Array.from({ length: n }, () => 'EB04-007');
/** The opponent's Leader, 7000, attacks yours, 5000. You hold two Gum-Gum Giant (+4000, DON!! −2). */
const attacked = (active: number, rested: number, characters: string[] = []) => {
  const spec = {
    ...{ mode: 'ai', seed: 21, turn: 6, activePlayer: 'p2', firstPlayer: 'p1' },
    p1: {
      leader: 'OP09-061',
      life: many(3),
      hand: [GIANT, GIANT, 'OP17-040', 'OP08-051'],
      characters,
      deck: many(15),
      costArea: { active, rested },
    },
    p2: {
      leader: { card: 'OP17-039', don: 2 },
      life: many(3),
      hand: [],
      deck: many(15),
      costArea: { active: 0, rested: 3 },
    },
  };
  return `scenario=json:${Buffer.from(JSON.stringify(spec)).toString('base64url')}&speed=4`;
};

const detail = (page: Page) => page.locator('.dock');
const text = (page: Page) => page.locator('.dock-scroll');
const scrolled = (page: Page) => text(page).evaluate((el) => Math.round(el.scrollTop));
const left = (page: Page) =>
  text(page).evaluate((el) => Math.round(el.scrollHeight - el.clientHeight - el.scrollTop));

/** The mouse over a card whose text is longer than its detail. */
async function hoverLong(page: Page) {
  const cards = page.locator('.bc[data-handle][data-card]');
  for (let i = 0; i < (await cards.count()); i++) {
    const card = cards.nth(i);
    const at = mid(await box(card));
    await page.mouse.move(DESKTOP.width / 2, 1);
    await expect(detail(page)).toHaveCount(0);
    await page.mouse.move(at.x, Math.min(at.y, page.viewportSize()!.height - 6), { steps: 3 });
    await page.waitForTimeout(350);
    if ((await detail(page).count()) && (await left(page)) > 24)
      return { x: at.x, y: Math.min(at.y, page.viewportSize()!.height - 6) };
  }
  throw new Error('no card with a long text');
}
/** As a hand does it: about a third of a second, all the way across what lies between. */
async function glide(page: Page, a: { x: number; y: number }, b: { x: number; y: number }) {
  for (let i = 1; i <= 20; i++) {
    await page.mouse.move(a.x + ((b.x - a.x) * i) / 20, a.y + ((b.y - a.y) * i) / 20);
    await page.waitForTimeout(16);
  }
}

for (const [name, size] of SIZES)
  test(`the wheel scrolls it, on the card and on the detail: ${name}`, async ({ page }) => {
    await matGame(page, LATE, size);
    const card = await hoverLong(page);
    await page.mouse.wheel(0, 20);
    await expect.poll(() => scrolled(page)).toBe(20);
    await expect(page.locator('.dock-more')).toBeVisible();
    const which = await page.locator('.dock-name').textContent();
    await glide(page, card, mid(await box(detail(page))));
    await page.waitForTimeout(500);
    await expect(page.locator('.dock-name')).toHaveText(which!);
    await page.mouse.wheel(0, 900);
    // The last line is in view, and nothing says that there is more.
    await expect.poll(() => left(page)).toBeLessThanOrEqual(1);
    await expect(page.locator('.dock-more')).toBeHidden();
    // It never takes a click: what lies under it does.
    expect(await detail(page).evaluate((el) => getComputedStyle(el).pointerEvents)).toBe('none');
  });

for (const mode of ['the playmat', 'the side panel'] as const)
  test(`a corner pulled from the preview: larger, kept, and the size after it: ${mode}`, async ({
    page,
  }) => {
    if (mode === 'the playmat') await matGame(page, LATE, DESKTOP);
    else {
      await page.setViewportSize(DESKTOP);
      await startGame(page, LATE);
    }
    const card = await hoverLong(page);
    const was = await box(detail(page));
    // The corner that faces the middle of the screen.
    const west = was.x > 300;
    const top = mode === 'the playmat' && was.y > 300;
    const corner = {
      x: west ? was.x + 3 : was.x + was.width - 3,
      y: top ? was.y + 3 : was.y + was.height - 3,
    };
    await glide(page, card, corner);
    await page.mouse.down();
    await page.mouse.move(corner.x + (west ? -160 : 160), corner.y, { steps: 6 });
    await page.mouse.up();
    await expect(page.locator('.dock.pinned')).toBeVisible();
    const now = await box(detail(page));
    expect(Math.round(now.width - was.width)).toBe(160);
    // Nothing in it is wider than it is.
    expect(await text(page).evaluate((el) => el.scrollWidth - el.clientWidth)).toBeLessThan(2);
    await page.mouse.move(DESKTOP.width / 2, 1);
    await page.waitForTimeout(400);
    await expect(page.locator('.dock.pinned')).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(detail(page)).toHaveCount(0);
    await page.reload();
    await expect(page.locator('#decision')).toBeVisible({ timeout: 15_000 });
    await expect(page.locator('.bc[data-handle]').first()).toBeVisible();
    await page.waitForTimeout(600);
    await hoverLong(page);
    // (The side panel's previews keep to the panel; one that is asked for has the size.)
    const next = await box(detail(page));
    expect(Math.round(next.width)).toBe(Math.round(mode === 'the playmat' ? now.width : was.width));
    expect(inside(next, { x: 0, y: 0, ...DESKTOP })).toBe(true);
  });

test('while a target is chosen the detail is out of the way', async ({ page }) => {
  await matGame(page, LATE, DESKTOP);
  await page.locator('.mc[data-zone="my-row"].bc-leader').click();
  await expect(page.locator('.mc.legal, .mc.target').first()).toBeVisible();
  await page.mouse.move(DESKTOP.width / 2, 1);
  const at = mid(await box(page.locator('.mc[data-zone="opp-row"].bc-leader')));
  await page.mouse.move(at.x, at.y, { steps: 3 });
  await page.waitForTimeout(400);
  await expect(page.locator('.dock-corner')).toHaveCount(0);
});

test('no DON!! for an Event [Counter]: a tap says why', async ({ page }) => {
  await openMat(page, attacked(0, 3), DESKTOP);
  expect(await nextDecision(page)).toBe('counter');
  await page.locator(`${HAND}[data-card="${GIANT}"]`).first().click();
  const bar = page.locator('.mat-bar');
  const why = "You can't pay this Event's cost and activation cost together.";
  await expect(bar.locator('.bar-words')).toHaveText(why);
  await expect(page.locator('#use-btn')).toHaveAttribute('aria-disabled', 'true');
  await page.locator('#cancel-btn:not([data-waits])').click();
  await expect(bar.getByTestId('battle-number')).toHaveText('−3000');
});

test('the same before the block', async ({ page }) => {
  await openMat(page, attacked(0, 3, ['OP17-046']), DESKTOP);
  expect(await nextDecision(page)).toBe('block');
  await page.locator(`${HAND}[data-card="${GIANT}"]`).first().click();
  await expect(page.locator('.mat-bar .bar-words')).toHaveText(/can't pay this Event's cost/);
});

for (const [name, size] of [
  ['iPhone', { width: 393, height: 659 }],
  ['iPad', { width: 834, height: 1107 }],
  ['desktop', DESKTOP],
] as const)
  test(`DON!! to return, then an attack that fails: ${name}`, async ({ page }) => {
    await openMat(page, attacked(2, 3), size);
    expect(await nextDecision(page)).toBe('counter');
    await expect(page.locator('#take-hit')).toHaveText('Take the hit');
    await page.locator(`${HAND}[data-card="${GIANT}"]`).first().click();
    // Use it, then pay for what it may do.
    await page.locator('#use-btn:not([data-waits])').click();
    await expect(page.locator('#skip-btn')).toBeVisible();
    await page.locator('#use-btn:not([data-waits])').click();
    const bar = page.locator('.mat-bar');
    await expect(bar).toContainText('Return rested ones first to keep active DON!!');
    const words = await box(page.locator('.bar-hint'));
    expect(inside(words, { x: 0, y: 0, ...size })).toBe(true);
    await page
      .locator('.bar-options button', { hasText: /rested/i })
      .last()
      .click();
    await expect(bar).toContainText('Trash 1 of your cards');
    await page.waitForTimeout(500);
    await page.locator(`${HAND}[data-card="OP17-040"]`).click();
    await page.locator('.bar-btns button:not([data-waits])', { hasText: 'Trash 1' }).click();
    await expect(bar).toContainText('Choose up to 1');
    await page.waitForTimeout(500);
    await page.locator('.mc[data-zone="my-row"].bc-leader').click();
    await page.locator('.bar-btns button:not([data-waits])', { hasText: 'Choose 1' }).click();
    const take = page.locator('#take-hit');
    await expect(page.getByTestId('battle-number')).toHaveText('+1000');
    await expect(take).toHaveText('Done · the attack fails');
    expect(inside(await box(take), { x: 0, y: 0, ...size })).toBe(true);
    await expect(bar.getByText('Take the hit')).toHaveCount(0);
  });
