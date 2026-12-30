/**
 * The hands-on table (owner, 2026-12-07; chores.ts): with the setting on, the table's bookkeeping
 * is left for the player. Paying for a play by clicking or sweeping the cost area; a card to the
 * trash by drag; the start of a turn in table order; the keyboard path (Enter, D); the game held
 * until the steps are done; the mode switched off from the game's menu.
 */
import { expect, test, type Page } from '@playwright/test';
import { startGame } from './game-support.ts';
import { drag, mid } from './support/drag.ts';

const LATE = 'scenario=late&seed=7&speed=4';
const ON = JSON.stringify({
  on: true,
  groups: { turnStart: true, pay: true, battle: true, cleanup: true, effects: true },
});

test.beforeEach(async ({ page }) => {
  await page.addInitScript((v) => window.localStorage.setItem('optcg.handson.v1', v), ON);
});

const bar = (page: Page) => page.locator('#chores');
const step = (page: Page) => page.locator('#chores .chores-what');
const active = async (page: Page) =>
  Number(
    /(\d+) active DON/.exec(
      (await page.locator('[data-zid="costArea"]').textContent()) ?? '',
    )?.[1] ?? NaN,
  );

/** Play the first playable hand card through its action bar. */
async function playOne(page: Page) {
  await page.locator('[data-zone="hand"][data-glyph="play"]').first().click();
  await page.getByRole('menuitem', { name: /Play/ }).click();
}

test('a play is paid by hand: the DON!! stay active until rested, one per click', async ({
  page,
}) => {
  await startGame(page, LATE);
  const before = await active(page);
  await playOne(page);
  await expect(step(page)).toHaveText(/^Pay: rest (\d) DON!!$/);
  const n = Number(/rest (\d)/.exec((await step(page).textContent())!)![1]);
  // The decision panel gives way to the bar, and the DON!! are still standing.
  await expect(page.locator('#decision')).toHaveCount(0);
  expect(await active(page)).toBe(before);
  await expect(page.locator('[data-zid="costArea"][data-chore]')).toHaveCount(1);
  for (let i = 0; i < n; i++) {
    await page.locator('[data-zid="costArea"] .rowbtn').click();
    await expect.poll(() => active(page)).toBe(before - i - 1);
  }
  // Kyo draws a card when played: the next step is that draw, from the lit deck.
  await expect(step(page)).toHaveText('Draw a card');
  await expect(page.locator('[data-zid="deck"][data-chore]')).toHaveCount(1);
  const hand = await page.locator('[data-zone="hand"].bc').count();
  const board = (await page.locator('.board').boundingBox())!;
  const d = await drag(page, mid((await page.locator('[data-zid="deck"]').boundingBox())!), {
    x: board.x + board.width / 2,
    y: board.y + board.height - 20,
  });
  await expect(page.locator('.dspot.over')).toContainText('To hand');
  await d.up();
  await expect(bar(page)).toHaveCount(0);
  await expect(page.locator('#decision')).toHaveAttribute('data-kind', 'main');
  expect(await page.locator('[data-zone="hand"].bc').count()).toBe(hand + 1);
});

test('by keyboard: Enter does the step in hand, D does the rest', async ({ page }) => {
  await startGame(page, LATE);
  await playOne(page);
  await expect(bar(page)).toBeVisible();
  // Focus lands on "Do it" (the bar is where the decision would be).
  await expect(page.locator('#chore-one')).toBeFocused();
  const first = await step(page).textContent();
  await page.keyboard.press('Enter');
  await expect(step(page)).not.toHaveText(first!);
  await page.keyboard.press('d');
  await expect(bar(page)).toHaveCount(0);
  await expect(page.locator('#decision')).toHaveAttribute('data-kind', 'main');
});

test('a wrong pile says what the step wants (the bar shakes; nothing happens)', async ({
  page,
}) => {
  await startGame(page, LATE);
  const before = await active(page);
  await playOne(page);
  await expect(step(page)).toHaveText(/^Pay/);
  await page.locator('[data-zid="deck"]').click();
  await expect(step(page)).toHaveText(/^Pay/);
  expect(await active(page)).toBe(before);
});

test('the start of my turn, in table order, and the AI waits for me', async ({ page }) => {
  await startGame(page, LATE);
  // Do the play's steps, then end the turn; answer the AI's turn plainly.
  await playOne(page);
  await page.keyboard.press('d');
  await expect(page.locator('#decision')).toHaveAttribute('data-kind', 'main');
  await page.keyboard.press('e');
  const seen: string[] = [];
  for (let i = 0; i < 120; i++) {
    if (await bar(page).count()) {
      const t = (await step(page).textContent()) ?? '';
      if ((await page.locator('.turn-words').textContent())?.includes('Your turn')) {
        seen.push(t);
        if (/^Stand up|^Draw|^Place|^Take/.test(t)) break;
      }
      await page.locator('#chore-one').click();
      continue;
    }
    // (The bar may come between the two looks, and the panel then goes: look again, do not wait for it.)
    const kind = await page
      .locator('#decision')
      .getAttribute('data-kind', { timeout: 1000 })
      .catch(() => null);
    if (kind && kind !== 'waiting' && kind !== 'none' && kind !== 'main') {
      const b = page
        .locator('#decision button')
        .filter({ hasText: /Take the hit|No block|Skip|Add to hand|Done|Keep/ })
        .first();
      if (await b.count()) await b.click();
    }
    await page.waitForTimeout(250);
  }
  // Refresh first: the DON!! rested last turn stand up by hand.
  await expect(step(page)).toHaveText(/^Stand up your \d+ DON!!$/);
  await expect(page.locator('#decision')).toHaveCount(0);
  const order: string[] = [];
  for (let i = 0; i < 10 && (await bar(page).count()); i++) {
    order.push((await step(page).textContent())!.replace(/\d+/g, 'n'));
    await page.locator('#chore-one').click();
    await page.waitForTimeout(50);
  }
  const kinds = [...new Set(order.map((t) => t.split(' ')[0]))];
  expect(kinds).toEqual(['Stand', 'Draw', 'Place']);
  await expect(page.locator('#decision')).toHaveAttribute('data-kind', 'main');
});

test('switched off from the game menu: every step left is done at once', async ({ page }) => {
  await startGame(page, LATE);
  await playOne(page);
  await expect(bar(page)).toBeVisible();
  await page.getByRole('button', { name: 'Game menu' }).click();
  await page.getByRole('menuitem', { name: 'Table: Done for you' }).click();
  await expect(bar(page)).toHaveCount(0);
  await expect(page.locator('#decision')).toHaveAttribute('data-kind', 'main');
  // And it stays off: the next play is paid for at once.
  await playOne(page);
  await expect(bar(page)).toHaveCount(0);
});

test('an attack: the attacker is turned sideways by hand before the battle goes on', async ({
  page,
}) => {
  await startGame(page, LATE);
  const leader = page.locator('[data-zone="my-row"].bc-leader');
  await leader.click();
  await page.getByRole('menuitem', { name: /Attack/ }).click();
  await page.locator('[data-zone="opp-row"].bc-leader').click();
  await page.locator('#bar-confirm, #confirm-attack').first().click();
  await expect(step(page)).toHaveText(/^Turn .* sideways$/);
  // Still upright on the board, and tagged with what to do.
  await expect(leader).not.toHaveClass(/\brested\b/);
  await expect(leader.locator('.tg')).toContainText(['Turn sideways']);
  await leader.click();
  await expect
    .poll(async () => ((await step(page).count()) ? await step(page).textContent() : ''))
    .not.toMatch(/sideways/);
});

test.describe('by finger', () => {
  test.use({ hasTouch: true, viewport: { width: 1180, height: 740 } });
  test.beforeEach(({ browserName }, info) => {
    test.skip(browserName !== 'chromium' || info.project.name !== '720p', 'one touch run');
  });

  // The cost area and the Deck are elsewhere on the mat (a tablet's default).
  for (const [where, mode] of [
    ['on the mat', 'on'],
    ['beside the side panel', 'off'],
  ] as const)
    test(`${where}: a sweep of the finger across the cost area pays; a drag from the deck draws`, async ({
      page,
    }) => {
      await page.addInitScript((v) => window.localStorage.setItem('optcg.playmat.v1', v), mode);
      await startGame(page, LATE);
      await expect(page.locator('.mat-bar')).toHaveCount(mode === 'on' ? 1 : 0);
      // (On the mat the bar between the two sides asks for them.)
      const says = mode === 'on' ? page.locator('.bar-say') : step(page);
      const before = await active(page);
      await page.locator('[data-zone="hand"][data-glyph="play"]').first().tap();
      if (mode === 'on') await page.locator('.bar-btns .bbtn.gold').tap();
      else await page.getByRole('menuitem', { name: /Play/ }).tap();
      await expect(says).toHaveText(/^Pay: rest 2 DON!!$/);
      const ca = (await page.locator('[data-zid="costArea"]').boundingBox())!;
      const y = ca.y + ca.height / 2;
      const d = await drag(page, { x: ca.x + 16, y }, { x: ca.x + 16 + 60, y }, { touch: true });
      await d.up();
      await expect.poll(() => active(page)).toBe(before - 2);
      await expect(says).toHaveText('Draw a card');
      const board = (await page.locator('.board').boundingBox())!;
      const e = await drag(
        page,
        mid((await page.locator('[data-zid="deck"]').boundingBox())!),
        { x: board.x + board.width / 2, y: board.y + board.height - 10 },
        { touch: true },
      );
      await e.up();
      await expect(page.locator('#chore-one')).toHaveCount(0);
    });
});
