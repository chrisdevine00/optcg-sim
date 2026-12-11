/**
 * Design revisions, slice 6 (owner, 2026-12-09; D3): any card can be picked up, and one with
 * nowhere to go springs back and says why; the opponent's side is mirrored (their Life on the
 * right, their deck on the left), their cards upright.
 */
import { expect, test } from '@playwright/test';
import { serveArt } from './game-support.ts';

const GAME = './play?p1=training%3Afranky-base&p2=OP17-039-rocks%231&opp=rookie&seed=7&start=1';

test('the opponent’s side is mirrored: Life right, deck and Trash left, Stage left of the Leader', async ({
  page,
}, info) => {
  test.skip(info.project.name === 'ipad-portrait', 'the rows arrangement is not mirrored');
  await serveArt(page);
  await page.goto(GAME);
  await page.locator('#keep-btn').click({ timeout: 30_000 });
  await expect(page.locator('#endturn-btn')).toBeVisible({ timeout: 30_000 });
  const x = async (sel: string) => {
    const b = (await page.locator(sel).first().boundingBox())!;
    return b.x + b.width / 2;
  };
  const opp = '[data-zone="opp-row"]';
  const leader = await x(`${opp} .bc-leader, ${opp}.bc-leader`);
  expect(await x(`${opp}.z.life, ${opp} .z.life`)).toBeGreaterThan(leader);
  expect(await x(`${opp}.z.deck, ${opp} .z.deck`)).toBeLessThan(leader);
  expect(await x(`${opp}.z.trash, ${opp} .z.trash`)).toBeLessThan(leader);
  // Yours is as it was: Life on the left.
  const mine = '[data-zone="my-row"]';
  expect(await x(`${mine}.z.life, ${mine} .z.life`)).toBeLessThan(
    await x(`${mine} .bc-leader, ${mine}.bc-leader`),
  );
});

test('a card with nowhere to go can still be picked up; it springs back and says why', async ({
  page,
}, info) => {
  test.skip(info.project.name.startsWith('ipad'), 'mouse drag');
  await serveArt(page);
  await page.goto(GAME);
  await page.locator('#keep-btn').click({ timeout: 30_000 });
  await expect(page.locator('#endturn-btn')).toBeVisible({ timeout: 30_000 });
  // Turn 1, one DON!!: a hand card that costs more cannot be played.
  const card = page.locator('.bc[data-zone="hand"]:not(.legal)').last();
  const home = (await card.boundingBox())!;
  await page.mouse.move(home.x + 16, home.y + 16);
  await page.mouse.down();
  await page.mouse.move(home.x + 60, home.y - 220, { steps: 8 });
  await expect(page.locator('.bc.drag-ghost')).toBeVisible();
  await page.mouse.up();
  await expect(page.locator('.whynot')).toContainText(/Can’t play .+: /);
  await expect(page.locator('.bc.drag-ghost')).toHaveCount(0);
  const back = (await card.boundingBox())!;
  expect(Math.abs(back.x - home.x)).toBeLessThan(3);
  // The opponent's Leader too: it lifts, and goes back with a reason.
  const theirs = (await page
    .locator('[data-zone="opp-row"] .bc-leader, .bc-leader')
    .first()
    .boundingBox())!;
  await page.mouse.move(theirs.x + 20, theirs.y + 20);
  await page.mouse.down();
  await page.mouse.move(theirs.x + 120, theirs.y + 160, { steps: 8 });
  await page.mouse.up();
  await expect(page.locator('.whynot')).toContainText('opponent’s card');
});
