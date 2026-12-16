/**
 * Design revisions, slice 3 (owner, 2026-12-09; D2): a prompt is answered on the board, beside the
 * card or zone it concerns; the rail keeps the event log and End turn; a refused lesson step says
 * what comes first, at the card; "Why?" and Rewind show on the log line in use.
 */
import { expect, test, type Page } from '@playwright/test';
import { serveArt, startGame } from './game-support.ts';

const box = async (page: Page, sel: string) => (await page.locator(sel).first().boundingBox())!;

async function lesson(page: Page, id: string) {
  await serveArt(page);
  await page.goto(`./train/franky-base/lines/${id}`);
  await expect(page.getByTestId('line-card')).toHaveAttribute('data-lesson', id, {
    timeout: 30_000,
  });
}

test('an effect’s prompt is on the board, clear of the lit cards; the rail keeps the log and End turn', async ({
  page,
}) => {
  await lesson(page, 'stage-counter');
  await expect(page.locator('#decision')).toHaveAttribute('data-kind', 'optional');
  await expect(page.locator('#decision')).toHaveClass(/floating/);
  await expect(page.locator('#use-btn')).toBeVisible();
  const board = await box(page, '.board');
  const rail = await box(page, '[data-testid="rail-rest"]');
  const prompt = await box(page, '#decision');
  // Inside the board, not in the rail.
  expect(prompt.x).toBeGreaterThanOrEqual(board.x);
  expect(prompt.x + prompt.width).toBeLessThanOrEqual(rail.x);
  // The rail: the question in a line, End turn waiting, and the log with its lines (not a ticker).
  await expect(page.getByTestId('rail-rest')).toContainText('Answer on the board');
  await expect(
    page.getByTestId('rail-rest').getByRole('button', { name: /End turn/ }),
  ).toHaveAttribute('aria-disabled', 'true');
  await expect(page.locator('.log-row').first()).toBeVisible();
  // It holds still: the same place a moment later.
  await page.waitForTimeout(900);
  const again = await box(page, '#decision');
  expect([again.x, again.y]).toEqual([prompt.x, prompt.y]);
  // Answered there.
  await page.locator('#use-btn').click();
  await expect(page.locator('#decision')).not.toHaveAttribute('data-kind', 'optional');
});

test('a refused lesson step says what comes first, at the card that was pressed', async ({
  page,
}) => {
  await lesson(page, 'free-stage');
  await expect(page.locator('#decision')).toHaveAttribute('data-kind', 'main');
  // The step teaches Nami first: the Leader is not lit yet.
  const leader = page.locator('[data-zone="my-row"].bc-leader');
  await leader.click();
  const why = page.locator('.whynot');
  await expect(why).toContainText('Not yet: play Nami first.');
  const at = (await leader.boundingBox())!;
  const w = (await why.boundingBox())!;
  // Just above the card, not across the board.
  expect(w.y + w.height).toBeLessThanOrEqual(at.y + 1);
  expect(at.y - (w.y + w.height)).toBeLessThan(24);
  expect(Math.abs(w.x - at.x)).toBeLessThan(320);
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
