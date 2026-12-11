/**
 * Design revisions, slice 5 (owner, 2026-12-09; D5): given DON!! are tucked under their card and
 * can be counted; several DON!! move in one gesture; the Hands-on table is a three-way choice with
 * the five switches behind "Customize".
 */
import { expect, test, type Page } from '@playwright/test';
import { serveArt } from './game-support.ts';

const GAME = './play?p1=training%3Afranky-base&p2=OP17-039-rocks%231&opp=rookie&seed=7&start=1';

async function dragDon(page: Page, from: 'first' | 'last') {
  const toks = page.locator('[data-zid="costArea"] .tok:not(.r)');
  const n = await toks.count();
  const b = (await toks.nth(from === 'first' ? 0 : n - 1).boundingBox())!;
  const leader = (await page.locator('.bc-leader').last().boundingBox())!;
  await page.mouse.move(b.x + 3, b.y + b.height / 2);
  await page.mouse.down();
  await page.mouse.move(b.x + 30, b.y - 30, { steps: 4 });
  await page.mouse.move(leader.x + leader.width / 2, leader.y + leader.height / 2, { steps: 10 });
  await page.mouse.up();
}

test('a stack of DON!! is given in one drag and can be counted under the card', async ({
  page,
}, info) => {
  test.skip(info.project.name.startsWith('ipad'), 'mouse drag');
  await serveArt(page);
  await page.goto(GAME);
  await page.locator('#keep-btn').click({ timeout: 30_000 });
  await expect(page.locator('#endturn-btn')).toBeVisible({ timeout: 30_000 });
  // Turn 1: one DON!!; the top one alone is one.
  await dragDon(page, 'last');
  const mine = page.locator('.bc-leader').last();
  await expect(mine.locator('.don-under i')).toHaveCount(1);
  await page.locator('#endturn-btn').click();
  await expect(page.locator('.mid-turn')).toContainText('Turn 3', { timeout: 60_000 });
  await expect(page.locator('#endturn-btn')).toBeVisible({ timeout: 30_000 });
  const toks = page.locator('[data-zid="costArea"] .tok:not(.r)');
  await expect(toks).toHaveCount(3);
  // Pressing the bottom one of the fan carries all three: one gesture, one log line.
  await dragDon(page, 'first');
  await expect(toks).toHaveCount(0);
  await expect(mine.locator('.don-under i')).toHaveCount(3);
  await expect(page.locator('.log-row').last()).toContainText('Give 3 DON!!');
  // Each tucked DON!! shows its own strip left of the card.
  const xs = await mine
    .locator('.don-under i')
    .evaluateAll((els) => els.map((e) => Math.round(e.getBoundingClientRect().left)));
  const card = (await mine.locator('.bc-face').boundingBox())!;
  expect(new Set(xs).size).toBe(3);
  for (const x of xs) expect(x).toBeLessThan(card.x);
});

test('Settings: Done for you, Guided or By hand, with the five switches behind Customize', async ({
  page,
}) => {
  await serveArt(page);
  await page.goto('./settings');
  const group = page.getByRole('group', { name: 'Hands-on table' });
  await expect(group.getByRole('radio', { name: 'Done for you' })).toBeChecked();
  await expect(page.getByRole('button', { name: 'Customize' })).toHaveCount(0);
  await group.getByRole('radio', { name: 'Guided' }).check();
  const stored = () =>
    page.evaluate(() => JSON.parse(localStorage.getItem('optcg.handson.v1') ?? 'null'));
  expect(await stored()).toEqual({
    on: true,
    groups: { turnStart: false, pay: true, battle: true, cleanup: false, effects: false },
  });
  await page.getByRole('button', { name: 'Customize' }).click();
  await expect(page.getByRole('checkbox', { name: 'Paying costs' })).toBeChecked();
  await expect(page.getByRole('checkbox', { name: 'Clean-up' })).not.toBeChecked();
  // A mix of your own is none of the three.
  await page.getByRole('checkbox', { name: 'Clean-up' }).check();
  await expect(group.getByRole('radio', { name: 'Guided' })).not.toBeChecked();
  await group.getByRole('radio', { name: 'By hand' }).check();
  expect((await stored()).groups.turnStart).toBe(true);
  await page.reload();
  await expect(
    page.getByRole('group', { name: 'Hands-on table' }).getByRole('radio', { name: 'By hand' }),
  ).toBeChecked();
});
