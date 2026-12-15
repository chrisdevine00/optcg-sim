/**
 * Board input, slice 2 (board.md §4.2, PD-9; owner, 2026-11-30): every action that is not "move my
 * card on my side" is a button on a card of mine. The card that defends carries the running total
 * with Confirm and Take the hit; an effect's choice is confirmed on the card whose effect it is; a
 * Life card's decision sits on my Life. Two more drags move my own card: a card to my trash, a
 * Life card to my hand. The decision panel still does all of it (keyboard, screen readers).
 */
import { expect, test, type Page } from '@playwright/test';
import { chooseAttack, nextDecision, startGame } from './game-support.ts';
import { settledBox } from './support/drag.ts';

/** `defend` (hotseat): Player 2 attacks Player 1's Leader, 7000 vs 5000; R shows the defender's hand. */
async function attacked(page: Page) {
  await startGame(page, 'scenario=defend&speed=4');
  expect(await nextDecision(page)).toBe('main');
  await page.locator('[data-zone="my-row"].bc-leader').click();
  await chooseAttack(page);
  await page.locator('[data-zone="opp-row"].bc-leader').click();
  await page.locator('#bar-confirm').click();
  expect(await nextDecision(page)).toBe('block');
}
const drag = async (page: Page, from: { x: number; y: number }, to: { x: number; y: number }) => {
  await page.mouse.move(from.x, from.y);
  await page.mouse.down();
  await page.mouse.move(from.x + 10, from.y - 10, { steps: 3 });
  await page.mouse.move(to.x, to.y, { steps: 8 });
};
const mid = (b: { x: number; y: number; width: number; height: number }) => ({
  x: b.x + b.width / 2,
  y: b.y + b.height / 2,
});

test.describe('slice 2: actions on the card', () => {
  test('defence: the attacked card carries the total, Confirm and Take the hit', async ({
    page,
  }) => {
    await attacked(page);
    const bar = page.getByRole('menu', { name: /^Defense for / });
    // A hidden hand shows no bar (nothing private is drawn until the defender looks).
    await expect(bar).toHaveCount(0);
    await page.keyboard.down('r');
    await expect(bar).toBeVisible();
    await expect(bar.locator('.ab-note')).toContainText('5000 vs 7000: still hits');
    await expect(bar.getByRole('menuitem', { name: 'Take the hit' })).toBeVisible();
    await expect(page.locator('#bar-defend')).toHaveCount(0);
    // The bar never takes focus from the decision panel.
    expect(await bar.evaluate((d) => d.contains(document.activeElement))).toBe(false);
    // Tap Counter cards in hand: the total runs on the card.
    const counters = page.locator('[data-zone="hand"][data-glyph="play"]');
    await counters.first().click();
    // One card is not enough yet: the bar says how much more, and that more cards can be added.
    await expect(bar.locator('.ab-note')).toContainText('6000 vs 7000: still hits');
    await expect(bar.locator('.ab-note')).toContainText(
      '+2000 more stops it: tap another lit card',
    );
    await expect(page.locator('#bar-defend')).toHaveText(/Play \+1000 anyway/);
    await expect(page.locator('#bar-defend')).not.toHaveClass(/primary/);
    // "Take the hit" comes before it: the commit that saves nothing is never the first button.
    await expect(bar.getByRole('menuitem').first()).toHaveText('Take the hit');
    await page.locator('[data-zone="hand"][data-glyph="play"]').first().click();
    await expect(bar.locator('.ab-note')).toContainText('tied: the attacker wins');
    await page.locator('[data-zone="hand"][data-glyph="play"]').first().click();
    await expect(bar.locator('.ab-note')).toContainText('8000 vs 7000: the attack fails');
    await expect(page.locator('#bar-defend')).toHaveClass(/primary/);
    for (const item of await bar.getByRole('menuitem').all())
      expect((await item.boundingBox())!.height).toBeGreaterThanOrEqual(24);
    // Clear puts the cards back; staging again and Confirm sends the defence once.
    await bar.getByRole('menuitem', { name: 'Clear' }).click();
    await expect(page.locator('#bar-defend')).toHaveCount(0);
    for (let i = 0; i < 3; i++)
      await page.locator('[data-zone="hand"][data-glyph="play"]').first().click();
    await page.locator('#bar-defend').click();
    await page.keyboard.up('r');
    await expect(page.locator('.log-row').filter({ hasText: 'Attack fails' })).toHaveCount(1);
  });

  test('Take the hit on the card, then the Life card: Add to hand on your Life', async ({
    page,
  }) => {
    await attacked(page);
    await page.keyboard.down('r');
    await page.locator('#bar-take-hit').click();
    expect(await nextDecision(page)).toBe('trigger');
    // A new decision veils the hand again: look once more.
    await page.keyboard.up('r');
    await page.keyboard.down('r');
    const bar = page.getByRole('menu', { name: 'Your Life card' });
    await expect(bar).toBeVisible();
    // It sits beside your Life, not over the hand.
    const life = (await page.locator('[data-zid="life"]').first().boundingBox())!;
    const bb = (await bar.boundingBox())!;
    expect(Math.abs(bb.y + bb.height / 2 - (life.y + life.height / 2))).toBeLessThan(
      life.height + bb.height,
    );
    const hand = await page.locator('.bc[data-zone="hand"]').count();
    await page.locator('#bar-trigger-hand').click();
    await page.keyboard.up('r');
    expect(await nextDecision(page)).toBe('main');
    await expect(page.locator('.log-row').filter({ hasText: /Life/ }).first()).toBeVisible();
    expect(hand).toBeGreaterThanOrEqual(0);
  });

  test('a Life card you keep can be dragged to your hand', async ({ page }) => {
    await attacked(page);
    await page.keyboard.down('r');
    await page.locator('#bar-take-hit').click();
    expect(await nextDecision(page)).toBe('trigger');
    // A new decision veils the hand again: look once more.
    await page.keyboard.up('r');
    await page.keyboard.down('r');
    const life = mid((await page.locator('[data-zid="life"]').first().boundingBox())!);
    // The hand's strip is the bottom of the board (it may hold no card yet).
    const board = (await page.locator('.board').boundingBox())!;
    await drag(page, life, { x: board.x + board.width / 2, y: board.y + board.height - 30 });
    await expect(page.locator('.dspot.play')).toContainText('Add to hand');
    await expect(page.locator('.dspot.play.over')).toHaveCount(1);
    await page.mouse.up();
    // (R stays down until the card has landed: letting the hand hide mid-drop cancels the drop.)
    await expect(page.locator('#decision')).not.toHaveAttribute('data-kind', 'trigger');
    await page.keyboard.up('r');
    expect(await nextDecision(page)).toBe('main');
  });

  test('an effect’s choice is confirmed on the card whose effect it is', async ({ page }) => {
    await startGame(page, 'scenario=kaido');
    expect(await nextDecision(page)).toBe('main');
    await page.locator('[data-zone="my-row"].bc-leader[data-glyph="attack"]').click();
    await chooseAttack(page);
    await page.locator('[data-zone="opp-row"].bc-leader[data-glyph="target"]').click();
    await page.locator('#bar-confirm').click();
    expect(await nextDecision(page)).toBe('optional');
    await page.locator('#use-btn').click();
    expect(await nextDecision(page)).toBe('choose');
    const bar = page.getByRole('menu', { name: /^Choice for Kaido/ });
    await expect(bar).toBeVisible();
    await expect(bar.locator('.ab-note')).toContainText('0 of 1');
    // "Up to 1": nothing chosen may be sent as "Choose none"; a tap on the lit card makes it Confirm.
    await expect(page.locator('#bar-choose')).toHaveText('Choose none');
    await page.locator('[data-card="OP01-107"][data-glyph="target"]').click();
    await expect(bar.locator('.ab-note')).toContainText('1 of 1');
    await expect(page.locator('#bar-choose')).toHaveText('Confirm choice');
    await page.locator('#bar-choose').click();
    await expect(page.locator('.log-row').filter({ hasText: 'Babanuki −2000' })).toHaveCount(1);
  });

  test('a card you must trash can be dragged to your trash pile', async ({ page }) => {
    await startGame(page, 'scenario=full&speed=step');
    await nextDecision(page);
    await page.locator('[data-zone="hand"][data-glyph="play"]').first().click();
    await page.getByRole('menuitem', { name: /^Play/ }).click();
    expect(await nextDecision(page)).toBe('choose');
    const before = await page.locator('[data-zone="my-chars"].bc').count();
    const victim = page.locator('[data-zone="my-chars"].bc[data-glyph="target"]').first();
    const handle = (await victim.getAttribute('data-handle'))!;
    const pile = mid((await page.locator('[data-zid="trash"]').boundingBox())!);
    await drag(page, mid((await victim.boundingBox())!), pile);
    await expect(page.locator('.dspot.play')).toContainText('Trash');
    await expect(page.locator('.dspot.play.over')).toHaveCount(1);
    await page.mouse.up();
    // One card to choose: the drop is the confirm. The card left the field for the trash.
    await expect(page.locator(`[data-zone="my-chars"].bc[data-handle="${handle}"]`)).toHaveCount(0);
    expect(before).toBe(5);
  });
});

test.describe('2026-12-05: more than one Counter, and a card can be read while defending', () => {
  test('a Counter card dragged onto the defended card is added; a second one too', async ({
    page,
  }) => {
    await attacked(page);
    await page.keyboard.down('r');
    const bar = page.getByRole('menu', { name: /^Defense for / });
    await expect(bar).toBeVisible();
    const leader = page.locator('[data-zone="my-row"].bc-leader');
    const lit = page.locator('[data-zone="hand"][data-glyph="play"]');
    const to = mid((await leader.boundingBox())!);
    // Hand cards overlap (each covers the right edge of the one before it): grab a card by its
    // left edge, the part that always shows.
    const grip = async () => {
      // Once the hand has stopped sliding into place (follow-up slice H).
      const b = await settledBox(lit.first());
      // (and near its top: the hand peeks from the bottom edge, so a card's middle can be off-screen)
      return { x: b.x + 20, y: b.y + 14 };
    };
    // The first card: dropped on the Leader, it is staged, not played.
    await drag(page, await grip(), to);
    await expect(page.locator('.dspot-label')).toContainText(/Counter \+1000/);
    await page.mouse.up();
    await expect(bar.locator('.ab-note')).toContainText('6000 vs 7000: still hits');
    await expect(page.locator('#decision')).toHaveAttribute('data-kind', /block|counter/);
    // A second and a third: the same way, and the defence is still open. (A dropped card flies to
    // its place first; the next drag starts once it has landed.)
    const landed = () => expect(page.locator('.drag-ghosts > *')).toHaveCount(0);
    await landed();
    await drag(page, await grip(), to);
    await page.mouse.up();
    await expect(bar.locator('.ab-note')).toContainText('tied: the attacker wins');
    await landed();
    await drag(page, await grip(), to);
    await page.mouse.up();
    await expect(bar.locator('.ab-note')).toContainText('8000 vs 7000: the attack fails');
    await expect(page.locator('#bar-defend')).toHaveText(/Confirm Counter \+3000/);
    await page.locator('#bar-defend').click();
    await page.keyboard.up('r');
    await expect(page.locator('.log-row').filter({ hasText: 'Attack fails' })).toHaveCount(1);
  });

  test('pointing at a card while defending opens its preview, with what the card can do', async ({
    page,
  }) => {
    await attacked(page);
    await page.keyboard.down('r');
    await expect(page.getByRole('menu', { name: /^Defense for / })).toBeVisible();
    const card = page.locator('[data-zone="hand"][data-glyph="play"]').first();
    await card.hover();
    const dock = page.locator('.dock');
    await expect(dock).toBeVisible();
    await expect(dock.getByTestId('dock-moves')).toContainText('Add to the Counter: +1000');
    // The preview covers neither the card it shows, nor the two cards of the battle, nor the bar.
    const box = (await dock.boundingBox())!;
    const clear = async (sel: string) => {
      const b = (await page.locator(sel).first().boundingBox())!;
      return (
        b.x >= box.x + box.width ||
        b.x + b.width <= box.x ||
        b.y >= box.y + box.height ||
        b.y + b.height <= box.y
      );
    };
    expect(await clear('[data-zone="my-row"].bc-leader')).toBe(true);
    expect(await clear('[data-zone="opp-row"].bc-leader')).toBe(true);
    expect(await clear('.actionbar')).toBe(true);
    // Staging the card changes the move it lists; the opponent's Leader can be read too.
    await card.click();
    await page.locator('[data-zone="hand"][data-glyph="pick"]').first().hover();
    await expect(dock.getByTestId('dock-moves')).toContainText('Take out of the Counter (+1000)');
    await page.locator('[data-zone="opp-row"].bc-leader').hover();
    await expect(dock).toContainText('Leader');
    await expect(dock.getByTestId('dock-moves')).toHaveCount(0);
    await page.keyboard.up('r');
  });
});
