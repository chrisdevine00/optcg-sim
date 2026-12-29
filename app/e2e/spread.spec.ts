/**
 * The owner's edits of 2026-12-02 (board.md §3.4, §3.5, §3.16): searched cards are spread large
 * across the middle of the board, the whole hand can be pulled out the same way, DON!! cards are
 * the size of every other card, the hand is held like a fan, and a page heading shows no ring.
 */
import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';
import { nextDecision, serveArt, startGame } from './game-support.ts';

const SAUL = 'OP17-089';
const RODO = 'OP17-094'; // {Elbaph}: the one card Saul's search may take
const FILLER = 'ST05-007';

const spec = {
  mode: 'ai',
  seed: 9,
  turn: 3,
  activePlayer: 'p1',
  firstPlayer: 'p1',
  p1: {
    leader: 'OP17-058',
    life: [FILLER, FILLER, FILLER],
    hand: [SAUL, FILLER, RODO, FILLER],
    characters: [],
    costArea: { active: 6, rested: 2 },
    deck: [FILLER, RODO, FILLER, ...Array.from({ length: 10 }, () => FILLER)],
  },
  p2: {
    leader: 'ST04-001',
    life: [FILLER, FILLER],
    hand: [],
    characters: [],
    deck: Array.from({ length: 10 }, () => 'OP01-012'),
    costArea: { active: 3, rested: 2 },
  },
};
const QUERY = `scenario=json:${Buffer.from(JSON.stringify(spec)).toString('base64url')}&speed=4`;

async function axe(page: Page) {
  const r = await new AxeBuilder({ page })
    .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa', 'best-practice'])
    .analyze();
  expect(r.violations.map((v) => `${v.id}: ${v.nodes[0]?.target.join(' ')}`)).toEqual([]);
}

test('a search spreads its cards across the middle: read, choose, confirm', async ({ page }) => {
  await startGame(page, QUERY);
  expect(await nextDecision(page)).toBe('main');
  await page.locator(`[data-zone="hand"][data-card="${SAUL}"]`).click();
  await page.getByRole('menuitem', { name: /^Play/ }).click();
  expect(await nextDecision(page)).toBe('choose');

  const spread = page.getByRole('group', { name: 'Choose from these cards' });
  await expect(spread).toBeVisible();
  const cards = spread.locator('.bc-spread');
  await expect(cards).toHaveCount(3);
  await expect(spread.locator('.bc-spread.off')).toHaveCount(2);
  await expect(spread.locator('.spread-off')).toHaveCount(2);
  // The cards are much larger than a card on the board, and all on the board.
  const board = (await page.locator('.board').boundingBox())!;
  const small = (await page.locator('[data-zone="my-row"].bc').first().boundingBox())!;
  for (const box of await cards.evaluateAll((els) =>
    els.map((e) => e.getBoundingClientRect().toJSON() as DOMRect),
  )) {
    expect(box.width).toBeGreaterThan(small.width * 1.8);
    expect(box.x).toBeGreaterThanOrEqual(board.x);
    expect(box.x + box.width).toBeLessThanOrEqual(board.x + board.width);
  }
  // Pointing at a card shows its preview, even one that cannot be chosen.
  await spread.locator('.bc-spread.off').first().hover();
  await expect(page.locator('.dock')).toContainText('Gordon');
  await axe(page);

  // Put the cards away to see the board, and bring them back.
  await page.getByRole('button', { name: 'See the board' }).click();
  await expect(spread).toHaveCount(0);
  await page.getByRole('button', { name: 'Show the 3 cards' }).click();
  await expect(spread).toBeVisible();

  const confirm = page.locator('#spread-confirm');
  await expect(confirm).toHaveText('Take none');
  await spread.locator(`.bc-spread[data-card="${RODO}"]`).click();
  await expect(confirm).toHaveText('Confirm choice');
  await expect(page.locator('#decision .count-line')).toContainText('1 of');
  await confirm.click();
  await expect(spread).toHaveCount(0);
  expect(await nextDecision(page)).toBe('main');
  await expect(page.locator(`[data-zone="hand"][data-card="${RODO}"]`)).toHaveCount(2);
});

test('the whole hand comes out into the middle and goes back', async ({ page }) => {
  await startGame(page, QUERY);
  expect(await nextDecision(page)).toBe('main');
  const hand = page.locator('[data-zone="hand"].bc');
  await expect(hand).toHaveCount(4);
  // By default the hand only peeks: most of each card is below the bottom edge.
  const vh = page.viewportSize()!.height;
  const first = (await hand.first().boundingBox())!;
  expect(vh - first.y).toBeLessThan(first.height * 0.45);

  await page.getByRole('button', { name: /Spread hand/ }).click();
  const spread = page
    .getByRole('group', { name: 'Your hand' })
    .filter({ has: page.locator('.bc-spread') });
  await expect(spread.locator('.bc-spread')).toHaveCount(4);
  await expect(hand).toHaveCount(0);
  await axe(page);
  await page.keyboard.press('Escape');
  await expect(page.locator('.bc-spread')).toHaveCount(0);
  await expect(hand).toHaveCount(4);

  // V does the same; a card picked from the spread goes back with the hand, selected.
  await page.keyboard.press('v');
  await expect(page.locator('.bc-spread')).toHaveCount(4);
  await page.locator(`.bc-spread[data-card="${SAUL}"]`).click();
  await expect(page.locator('.bc-spread')).toHaveCount(0);
  await expect(page.getByRole('menuitem', { name: /^Play/ })).toBeVisible();
});

test('DON!! cards are the size of the other cards', async ({ page }) => {
  await startGame(page, QUERY);
  expect(await nextDecision(page)).toBe('main');
  // Sizes are read once the cards have landed (their arrival grows them for a moment).
  const landed = () =>
    page.evaluate(() =>
      Promise.all(
        document
          .getAnimations()
          .filter((x) => x.effect?.getTiming().iterations !== Infinity)
          .map((x) => x.finished.catch(() => null)),
      ).then(() => null),
    );
  await landed();
  const leader = (await page.locator('[data-zone="my-row"].bc').first().boundingBox())!;
  const mine = page.locator('[data-zid="costArea"] .tok:not(.r)');
  await expect(mine).toHaveCount(6);
  await landed();
  const don = (await mine.first().boundingBox())!;
  expect(Math.abs(don.width - leader.width)).toBeLessThanOrEqual(1);
  expect(Math.abs(don.height - leader.height)).toBeLessThanOrEqual(1);
  // Rested ones are the same card turned on its side.
  const rested = (await page.locator('[data-zid="costArea"] .tok.r').first().boundingBox())!;
  expect(Math.abs(rested.width - leader.height)).toBeLessThanOrEqual(1);
  // Every DON!! card stays inside the cost area.
  const area = (await page.locator('[data-zid="costArea"]').boundingBox())!;
  for (const b of await page
    .locator('[data-zid="costArea"] .tok')
    .evaluateAll((els) => els.map((e) => e.getBoundingClientRect().toJSON() as DOMRect))) {
    expect(b.x).toBeGreaterThanOrEqual(area.x);
    expect(b.x + b.width).toBeLessThanOrEqual(area.x + area.width);
  }
});

test('a page heading takes focus without a ring', async ({ page }) => {
  await serveArt(page);
  await page.addInitScript(() =>
    localStorage.setItem('optcg.welcome.v1', JSON.stringify('know-rules')),
  );
  await page.goto('./');
  await page.getByRole('navigation', { name: 'Main' }).getByRole('link', { name: 'Learn' }).click();
  const h1 = page.locator('h1').first();
  await expect(h1).toBeFocused();
  expect(await h1.evaluate((e) => getComputedStyle(e).outlineStyle)).toBe('none');
  expect(await h1.evaluate((e) => getComputedStyle(e).boxShadow)).toBe('none');
});

test('a large hand stays clear of the Spread hand button: every card can be pressed', async ({
  page,
}) => {
  // Twelve cards in hand: the hand is as wide as it gets (found 2026-12-04: its leftmost card slid
  // under the button, which then took the press meant for the card).
  const big = { ...spec, p1: { ...spec.p1, hand: Array.from({ length: 12 }, () => FILLER) } };
  await startGame(
    page,
    `scenario=json:${Buffer.from(JSON.stringify(big)).toString('base64url')}&speed=4`,
  );
  const button = page.getByRole('button', { name: /^Spread hand/ });
  await expect(button).toBeVisible();
  const cards = page.locator('.bc[data-zone="hand"]');
  await expect(cards).toHaveCount(12);
  const bb = (await button.boundingBox())!;
  for (const c of await cards.all()) {
    const cb = (await c.boundingBox())!;
    expect(cb.x, 'a hand card starts right of the button').toBeGreaterThanOrEqual(bb.x + bb.width);
  }
  // The leftmost card takes its own press.
  await cards.first().click();
  await expect(cards.first()).toHaveClass(/selected/);
});
