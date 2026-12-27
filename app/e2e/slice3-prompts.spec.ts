/**
 * Design revisions, slice 3 (owner, 2026-12-09; D2): a prompt is answered on the board, beside the
 * card or zone it concerns; the rail keeps the event log and End turn; "Why?" and Rewind show on the log line in use.
 */
import { expect, test, type Page } from '@playwright/test';
import { startGame } from './game-support.ts';

const box = async (page: Page, sel: string) => (await page.locator(sel).first().boundingBox())!;

test('an effect’s prompt is on the board; the rail keeps the log and End turn', async ({
  page,
}) => {
  // Their Leader attacks at 8000, and Shark Submerge 3 asks before the Counter Step.
  const many = (id: string, n: number) => Array.from({ length: n }, () => id);
  const scenario = {
    ...{ mode: 'ai', seed: 182, turn: 4, activePlayer: 'p2', firstPlayer: 'p1' },
    p1: {
      leader: 'OP18-021',
      life: many('EB02-017', 4),
      hand: ['OP18-078'],
      stage: 'OP18-076',
      characters: [],
      deck: many('OP01-010', 10),
      costArea: { active: 0, rested: 2 },
    },
    p2: {
      leader: { card: 'ST04-001', don: 3 },
      life: many('OP01-010', 4),
      hand: [],
      deck: many('OP01-010', 10),
      costArea: { active: 0, rested: 0 },
    },
  };
  await startGame(
    page,
    `scenario=json:${Buffer.from(JSON.stringify(scenario)).toString('base64url')}&speed=4`,
  );
  await expect(page.locator('#decision')).toHaveAttribute('data-kind', 'optional', {
    timeout: 30_000,
  });
  await expect(page.locator('#decision')).toHaveClass(/floating/);
  const board = await box(page, '.board');
  const rail = await box(page, '[data-testid="rail-rest"]');
  const prompt = await box(page, '#decision');
  // Inside the board, not in the rail.
  expect(prompt.x).toBeGreaterThanOrEqual(board.x);
  expect(prompt.x + prompt.width).toBeLessThanOrEqual(rail.x);
  await expect(page.getByTestId('rail-rest')).toContainText('Answer on the board');
  await expect(
    page.getByTestId('rail-rest').getByRole('button', { name: /End turn/ }),
  ).toHaveAttribute('aria-disabled', 'true');
  await expect(page.locator('.log-row').first()).toBeVisible();
  // It holds still: the same place a moment later.
  await page.waitForTimeout(900);
  const again = await box(page, '#decision');
  expect([again.x, again.y]).toEqual([prompt.x, prompt.y]);
  await page.locator('#use-btn').click();
  await expect(page.locator('#decision')).not.toHaveAttribute('data-kind', 'optional');
});

test('a by-hand step is asked beside its pile; the mulligan under the opening hand', async ({
  page,
}) => {
  await page.addInitScript(() =>
    localStorage.setItem(
      'optcg.handson.v1',
      JSON.stringify({
        on: true,
        groups: { turnStart: true, pay: true, battle: true, cleanup: true, effects: true },
      }),
    ),
  );
  await startGame(page, 'seed=7');
  const chores = page.locator('#chores');
  await expect(chores).toHaveClass(/floating/);
  const board = await box(page, '.board');
  const c = await box(page, '#chores');
  expect(c.x + c.width).toBeLessThanOrEqual(board.x + board.width + 1);
  await expect(page.getByTestId('rail-rest')).toContainText('By hand');
  await page.locator('#chore-all').click();
  await expect(page.locator('#keep-btn')).toBeVisible({ timeout: 20_000 });
  // The opening hand is a spread over the dimmed board, its answers under it (follow-up slice A).
  await expect(page.locator('.zone.spread.opening #keep-btn')).toBeVisible();
  // Once the cards have flown into place, its answers are clear of every one of them. (The strip
  // they sit on is as wide as the board; the tilted outer cards reach into its empty ends.)
  const cards = page.locator('.zone.spread.opening .bc');
  const places = async () =>
    JSON.stringify(await cards.evaluateAll((els) => els.map((e) => e.getBoundingClientRect())));
  await expect(async () => {
    const was = await places();
    await page.waitForTimeout(250);
    expect(await places()).toBe(was);
  }).toPass({ timeout: 15_000 });
  const answers = await page.locator('.zone.spread.opening .spread-foot > *').all();
  expect(answers.length).toBeGreaterThan(0);
  for (const a of answers) {
    const p = (await a.boundingBox())!;
    for (const m of await cards.all()) {
      const r = (await m.boundingBox())!;
      const apart =
        p.x + p.width <= r.x ||
        r.x + r.width <= p.x ||
        p.y + p.height <= r.y ||
        r.y + r.height <= p.y;
      expect(apart).toBe(true);
    }
  }
});

test('“Why?” and Rewind show on the log line in use only', async ({ page }) => {
  await startGame(page, 'seed=7');
  await page.locator('#keep-btn').click();
  const whyBtn = page.locator('.log-why').first();
  await expect(whyBtn).toBeAttached({ timeout: 30_000 });
  await page.mouse.move(5, 5);
  await expect(whyBtn).toHaveCSS('opacity', '0');
  await whyBtn.locator('xpath=ancestor::li').hover();
  await expect(whyBtn).toHaveCSS('opacity', '1');
  await page.mouse.move(5, 5);
  await whyBtn.focus();
  await expect(whyBtn).toHaveCSS('opacity', '1');
});
