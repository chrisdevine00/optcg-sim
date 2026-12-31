/**
 * A card's details on a phone, with a real finger (owner, 2026-12-30: "a lot of times I couldn't scroll
 * when I needed to on mobile and I couldn't launch the detail at all in other cases"). Every page that
 * shows cards opens them; the window scrolls to its end from anywhere on it; the page behind does not
 * move; the name and Close stay in view.
 */
import { expect, test, type Page } from '@playwright/test';
import { press, spotOn, swipe } from './support/finger.ts';
import { matGame } from './support/mat.ts';

const phone = { viewport: { width: 390, height: 664 }, hasTouch: true, isMobile: true };

const at = (page: Page) =>
  page.evaluate(() => {
    const all = [...document.querySelectorAll<HTMLDialogElement>('dialog.cd[open]')];
    const d = all[all.length - 1]!;
    const close = [...d.querySelectorAll<HTMLElement>('.cd-nav')].pop()!.getBoundingClientRect();
    return {
      top: Math.round(d.scrollTop),
      left: Math.round(d.scrollHeight - d.clientHeight - d.scrollTop),
      page: Math.round(window.scrollY + (document.querySelector('.shell')?.scrollTop ?? 0)),
      close: Math.round(close.top),
      // Nothing inside the window scrolls by itself.
      inner: [...d.querySelectorAll<HTMLElement>('*')]
        .filter((e) => /auto|scroll/.test(getComputedStyle(e).overflowY))
        .map((e) => e.className),
    };
  });

/** Swipes the open window to its end and past it, from the card, then from the words. */
async function readsToTheEnd(page: Page) {
  // (With its words in: a deck's cards load after its window opens.)
  await expect(
    page.locator('dialog.cd[open] .cd-text li, dialog.cd[open] .cd-id').first(),
  ).toBeVisible();
  const start = await at(page);
  expect(start.inner).toEqual([]);
  for (let i = 0; i < 8 && (await at(page)).left > 1; i++)
    await swipe(page, { x: i % 2 ? 300 : 120, y: 500 }, { x: 0, y: -380 });
  await swipe(page, { x: 120, y: 500 }, { x: 0, y: -380 });
  await swipe(page, { x: 300, y: 300 }, { x: 0, y: -200 });
  const end = await at(page);
  expect(end.left).toBeLessThanOrEqual(1);
  expect(end.page).toBe(start.page);
  expect(end.close).toBeGreaterThanOrEqual(0);
  expect(end.close).toBeLessThan(40);
}

test.describe('details under a finger, on a phone', () => {
  test.use(phone);

  test('Cards: a card with 11 versions reads to its end, and the page stays', async ({ page }) => {
    await page.goto('cards?q=OP07-021&set=all');
    await page
      .locator('main button', { hasText: /Urouge/ })
      .first()
      .tap();
    await expect(page.getByRole('group', { name: /versions/ }).getByRole('button')).toHaveCount(11);
    await readsToTheEnd(page);
    await page.getByRole('button', { name: 'Close' }).tap();
    await expect(page.locator('dialog.cd[open]')).toHaveCount(0);
    // And the page scrolls again.
    await swipe(page, { x: 200, y: 500 }, { x: 0, y: -200 });
  });

  test('Decks: a deck opens, its cards open from it, and both scroll', async ({ page }) => {
    await page.goto('decks');
    await page.locator('.deck-tile-art').first().tap();
    await readsToTheEnd(page);
    await page.locator('.pv-row').last().tap();
    await expect(page.locator('#inspector-title')).toBeVisible();
    await expect(page.getByText('in this deck')).toBeVisible();
    await readsToTheEnd(page);
    await page.getByRole('button', { name: 'Close' }).last().tap();
    await expect(page.locator('#pv-title')).toBeVisible();
  });

  test('the builder: a card of the grid and a row of the deck open', async ({ page }) => {
    await page.goto('decks');
    await page.locator('.deck-tile-art').first().tap();
    await page.getByRole('dialog').getByRole('button', { name: /^Edit/ }).tap();
    await page.locator('.b-card').first().tap();
    await readsToTheEnd(page);
    await expect(page.getByRole('group', { name: /^Copies of/ })).toBeInViewport();
    await page.getByRole('button', { name: 'Close' }).tap();
    await page.getByRole('button', { name: /^Deck: / }).tap();
    const first = page.locator('.b-row').first();
    const was = await page.getByRole('button', { name: /^Deck: / }).textContent();
    await first.tap();
    await page
      .locator('.cd-slot')
      .getByRole('button', { name: /^Remove one/ })
      .tap();
    await page.getByRole('button', { name: 'Close' }).tap();
    await expect(page.getByRole('button', { name: /^Deck: / })).not.toHaveText(was!);
  });
});

test.describe('on a computer', () => {
  test('the window has one size from card to card, and the wheel moves it alone', async ({
    page,
  }) => {
    await page.goto('cards?q=luffy&set=all');
    await page.locator('main button', { hasText: /Luffy/ }).first().click();
    const box = () => page.locator('dialog.cd').boundingBox();
    const one = await box();
    for (let i = 0; i < 6; i++) await page.keyboard.press('PageDown');
    expect(await box()).toEqual(one);
    expect(one!.width).toBeLessThanOrEqual(912);
    await page.keyboard.press('Escape');
    await expect(page.locator('dialog.cd')).toHaveCount(0);
  });
});

// ---------- In a game and in training ----------

const HAND = '.mc[data-zone="hand"]';
const LONGEST = 'OP05-096';
/** A game in which the longest Event is in hand, and each side has a Character with much to read. */
const long =
  'scenario=json:' +
  Buffer.from(
    JSON.stringify({
      mode: 'ai',
      seed: 3,
      turn: 5,
      activePlayer: 'p1',
      firstPlayer: 'p1',
      p1: {
        leader: 'OP12-081',
        life: Array(3).fill('OP01-010'),
        deck: Array(10).fill('OP01-010'),
        costArea: { active: 4, rested: 0 },
        hand: [LONGEST, 'OP01-012'],
        characters: ['EB01-034', 'OP01-023'],
      },
      p2: {
        leader: 'ST04-001',
        life: Array(3).fill('OP01-010'),
        hand: [],
        deck: Array(10).fill('OP01-010'),
        costArea: { active: 4, rested: 0 },
        characters: ['EB01-034'],
      },
    }),
  ).toString('base64url') +
  '&speed=4';

const sheet = (page: Page) => page.locator('.dock.sheet');
const words = (page: Page) =>
  page.locator('.dock-scroll').evaluate((e) => ({
    top: Math.round(e.scrollTop),
    left: Math.round(e.scrollHeight - e.clientHeight - e.scrollTop),
  }));
async function hold(page: Page, sel: string) {
  const f = await press(page, await spotOn(page.locator(sel).first()));
  await expect(page.locator('.dock.pinned')).toBeVisible();
  await f.up();
  await page.waitForTimeout(150);
  await expect(page.locator('.dock.pinned')).toBeVisible();
}

test.describe('details under a finger, in a game', () => {
  test.use(phone);

  test('any card held opens them; the lift leaves them; a press above closes them', async ({
    page,
  }) => {
    await matGame(page, long, phone.viewport);
    for (const sel of [
      HAND,
      '.mc[data-zone="my-chars"]',
      '.mc[data-zone="opp-chars"]',
      '.bc-leader[data-zone="my-row"]',
      '.bc-leader[data-zone="opp-row"]',
    ]) {
      await hold(page, sel);
      const b = await sheet(page).boundingBox();
      expect(b!.width).toBe(390);
      expect(Math.round(b!.y + b!.height)).toBe(664);
      await page.touchscreen.tap(195, 20);
      await expect(sheet(page), sel).toHaveCount(0);
    }
    await expect(page.getByTestId('end-turn')).toBeVisible();
  });

  test('a card with nothing to do opens at a tap; one with a move says its name, which opens', async ({
    page,
  }) => {
    await matGame(page, long, phone.viewport);
    await page.locator('.mc[data-zone="opp-chars"]').first().tap();
    await expect(sheet(page)).toBeVisible();
    await sheet(page).getByRole('button', { name: 'Close (Escape)' }).tap();
    await expect(sheet(page)).toHaveCount(0);
    await page.locator(HAND).last().tap();
    await expect(sheet(page)).toHaveCount(0);
    await page.getByRole('button', { name: /^Show the card: / }).tap();
    await expect(sheet(page)).toBeVisible();
  });

  test('the longest text reads to its end on the smallest phone', async ({ page }) => {
    await matGame(page, long, { width: 320, height: 568 });
    await hold(page, `${HAND}[data-card="${LONGEST}"]`);
    expect((await words(page)).left).toBeGreaterThan(20);
    const mat = await page.evaluate(() => window.scrollY);
    for (let i = 0; i < 6 && (await words(page)).left > 1; i++)
      await swipe(page, { x: 160, y: 480 }, { x: 0, y: -260 });
    expect((await words(page)).left).toBeLessThanOrEqual(1);
    expect(await page.evaluate(() => window.scrollY)).toBe(mat);
    await expect(sheet(page).getByRole('button', { name: 'Close (Escape)' })).toBeInViewport();
  });

  test('they get out of the way when the game asks something', async ({ page }) => {
    await matGame(page, 'scenario=late&seed=7&speed=1', phone.viewport);
    await hold(page, '.bc-leader[data-zone="my-row"]');
    // The page says when they closed: the opponent asks about a second after the turn ends, sooner than
    // a slow machine can hold a card and look. (End turn is under the sheet: a key's click.)
    const closedAt = await page.evaluate(() => {
      const kind = () => document.querySelector('#decision')?.getAttribute('data-kind');
      document.querySelector<HTMLElement>('[data-testid="end-turn"]')!.click();
      return new Promise<string[]>((done) => {
        const seen: string[] = [];
        const look = () => {
          const open = !!document.querySelector('.dock.sheet');
          const now = `${open ? 'open' : 'closed'} ${kind()}`;
          if (seen.at(-1) !== now) seen.push(now);
          if (open) requestAnimationFrame(look);
          else done(seen);
        };
        look();
      });
    });
    expect(closedAt).toContain('open waiting');
    expect(closedAt.at(-1)).toMatch(/^closed (?!waiting|none)/);
  });

  test('training: the sheet leaves the task in view and its Hint in reach', async ({ page }) => {
    await page.goto('learn/L04/play');
    await expect(page.locator('.mat-bar')).toBeVisible({ timeout: 20_000 });
    await page.locator('.board .bc[data-card="ST22-013"]').first().tap();
    await expect(sheet(page)).toBeVisible();
    const task = (await page.locator('.guide').boundingBox())!;
    expect((await sheet(page).boundingBox())!.y).toBeGreaterThanOrEqual(task.y + task.height);
    await page.getByRole('button', { name: 'Hint' }).tap();
    await expect(page.locator('.guide')).toBeVisible();
  });
});
