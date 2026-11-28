/**
 * M5a: playing the Pirate AI. A game to completion with "Why?" on its moves (flows F10), and the
 * AI turn's pacing at 1× (flows F21, board.md §5.2: a typical turn in 8 s or less, the time of the
 * player's own Block and Counter decisions excluded). The controller measures each AI turn and
 * writes it to the game's `data-ai-turns` attribute.
 */
import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';
import { appendFileSync, mkdirSync } from 'node:fs';
import { decisionKind, nextDecision, playToEnd, startGame } from './game-support.ts';

const once = () => test.skip(test.info().project.name !== '720p', 'one pass is enough');

async function aiTurns(
  page: Page,
): Promise<{ turn: number; ms: number; speed: string; moves: number; thinkMs: number }[]> {
  const raw = (await page.locator('main.play').getAttribute('data-ai-turns')) ?? '';
  return raw
    .split(' ')
    .filter(Boolean)
    .map((x) => {
      const [turn, rest] = x.split(':');
      const [ms, tail] = rest!.split('@');
      const [speed, moves, thinkMs] = tail!.split('/');
      return {
        turn: Number(turn),
        ms: Number(ms),
        speed: speed!,
        moves: Number(moves),
        thinkMs: Number(thinkMs),
      };
    });
}

test.describe('M5a: the Pirate AI', () => {
  test('a game vs Pirate plays to completion, and its moves explain themselves', async ({
    page,
  }) => {
    test.setTimeout(240_000);
    const errors: string[] = [];
    page.on('pageerror', (e) => errors.push(e.message));
    await startGame(page, 'scenario=late&opp=pirate&speed=4&skip=1');
    await expect(page.locator('.oppname')).toContainText('Pirate AI');
    await playToEnd(page);
    await expect(page.locator('#decision-title')).toHaveText('Game over');
    // Every AI move with a choice has a "Why?" chip on its log line (flows F10).
    const why = page.getByRole('button', { name: /^Why\?/ });
    expect(await why.count()).toBeGreaterThan(0);
    await why.last().click();
    const panel = page.getByRole('dialog', { name: 'Why?' });
    await expect(panel).toBeVisible();
    // AI explanations cite public information only, and the chip says so (explanations.md).
    await expect(panel).toContainText(/Public information only|Best found in its time/);
    await panel.getByRole('button', { name: /More/ }).click();
    await expect(panel.getByRole('list', { name: 'Why it works' })).toBeVisible();
    const r = await new AxeBuilder({ page })
      .include('.why-panel')
      .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'])
      .analyze();
    expect(r.violations.map((v) => `${v.id}: ${v.nodes[0]?.target.join(' ')}`)).toEqual([]);
    await page.screenshot({ path: `.cache/m5a/${test.info().project.name}-why.png` });
    await page.keyboard.press('Escape');
    await expect(panel).toBeHidden();
    // Focus returns to the chip that opened the panel (on the next frame: wait for it, or it lands
    // after the focus below and the W key is pressed from the log, where board keys do not apply).
    await expect(why.last()).toBeFocused();
    // W opens "Why?" for the last AI move.
    await page.locator('#decision-title').focus();
    await page.keyboard.press('w');
    await expect(page.getByRole('dialog', { name: 'Why?' })).toBeVisible();
    expect(errors).toEqual([]);
  });

  /** Plays plainly at 1× (end each turn, take every hit) and returns the measured AI turns. */
  async function measure(page: Page, query: string, turns: number) {
    await startGame(page, query);
    for (let i = 0; i < 2000; i++) {
      const k = await nextDecision(page, 60_000);
      if (k === 'over') break;
      if ((await aiTurns(page)).length >= turns) break;
      if (k === 'main') await page.locator('#endturn-btn').click();
      else if (k === 'chooseFirst') await page.locator('#first-btn').click();
      else if (k === 'mulligan') await page.locator('#keep-btn').click();
      else if (k === 'block' || k === 'counter') await page.locator('#take-hit').click();
      else if (k === 'trigger') await page.locator('#trigger-hand').click();
      else if (k === 'optional') await page.locator('#skip-btn').click();
      else if (k === 'order') await page.locator('#order-0').click();
      else if (k === 'choose') {
        const opt = page.locator('#decision .opts button').first();
        if (await opt.count()) await opt.click();
        if ((await decisionKind(page)) === 'choose') await page.locator('#choose-done').click();
      }
      await page.waitForTimeout(20);
    }
    const out = (await aiTurns(page)).filter((t) => t.speed === '1');
    test.info().annotations.push({ type: 'ai-turn-ms', description: JSON.stringify(out) });
    // Observed numbers, whatever the verdict, so a trend is visible (test-results/ is a nightly artifact).
    mkdirSync('test-results', { recursive: true });
    appendFileSync(
      `test-results/ai-turns-${test.info().project.name}.jsonl`,
      JSON.stringify({ date: new Date().toISOString(), query, turns: out }) + '\n',
    );
    console.log(`AI turns at 1× (${query}): ${JSON.stringify(out)}`);
    return out;
  }

  /**
   * Each turn on its own (review M5a-12), against board.md §5.2: a typical turn (at most 6 moves,
   * the §5.2 typical turn's 3 moves and 3 attacks) within 8 s, in total and in the board's own
   * pacing (the turn minus the time it waited on the worker); a heavy turn within `heavyMs` of
   * board pacing, with compression on (§5.2 budgets heavy turns past 8 s rather than cut attack
   * holds); and the worker's visible time within 1 s on every turn. Iteration budgets make the AI
   * choose the same line on every machine.
   */
  const TYPICAL_MOVES = 6;
  /**
   * Wall-clock pacing is asserted in the nightly only (E2E_FULL=1; docs/runbooks/testing.md). Per
   * push the same turns are played through the real worker and reported, and board.md §5.2 is held
   * deterministically by app/test/ai-pacing.test.ts (the controller's own holds on a controlled
   * clock) and ai/test/budget.test.ts (the search honours its budget). The nightly bound on the
   * worker's wait is the §5.2 figure x 1.5 (1.5 s); the observed numbers go to
   * test-results/ai-turns-*.jsonl, and the failure message says which number is which.
   */
  const TIMED = !!process.env.E2E_FULL;
  const THINK_BOUND_MS = 1500; // 1,000 ms (board.md §5.2) x 1.5
  function checkTurns(turns: Awaited<ReturnType<typeof aiTurns>>, heavyMs = 8000) {
    if (!TIMED) return;
    for (const t of turns) {
      const limit = t.moves <= TYPICAL_MOVES ? 8000 : heavyMs;
      expect(
        t.ms - t.thinkMs,
        `turn ${t.turn}: animation and holds (${t.ms} ms in all, ${t.moves} moves; bound ${limit})`,
      ).toBeLessThanOrEqual(limit);
      expect(
        t.thinkMs,
        `turn ${t.turn}: waiting on the worker (${t.thinkMs} ms; §5.2 asks 1,000, nightly bound ${THINK_BOUND_MS} for a shared runner)`,
      ).toBeLessThanOrEqual(THINK_BOUND_MS);
      expect(t.ms, `turn ${t.turn}: the whole turn`).toBeLessThanOrEqual(limit + THINK_BOUND_MS);
    }
  }

  test.describe(() => {
    // A pacing failure must not be hidden by CI's retry.
    test.describe.configure({ retries: 0 });

    test('a typical AI turn at 1× takes 8 s or less; a heavy one compresses (flows F21)', async ({
      page,
    }) => {
      once();
      test.setTimeout(300_000);
      // A late-game turn (15 moves), then the first turns of a game from turn 1. The player ends
      // each turn at once and takes every hit; the player's own decisions are excluded.
      // The late turn's fixed line measures about 10.0 s compressed and 11.5 s without
      // compression, so 10.6 s fails if compression stops working (benchmarks.md, Pacing).
      const late = await measure(page, 'scenario=late&opp=pirate&speed=1&aibudget=iterations', 1);
      const early = await measure(
        page,
        'seed=31&first=me&opp=pirate&speed=1&aibudget=iterations',
        3,
      );
      expect(late.length + early.length).toBeGreaterThanOrEqual(3);
      expect(late[0]?.moves, 'the late turn is a heavy one').toBeGreaterThan(TYPICAL_MOVES);
      checkTurns([...late, ...early], 10_600);
    });

    test('AI turns at 1× over a whole game from turn 1 (nightly)', async ({ page }) => {
      once();
      test.skip(!process.env.E2E_FULL, 'a whole game at 1× runs nightly (E2E_FULL=1)');
      test.setTimeout(600_000);
      const turns = await measure(
        page,
        'seed=31&first=me&opp=pirate&speed=1&aibudget=iterations',
        8,
      );
      expect(turns.length).toBeGreaterThanOrEqual(3);
      checkTurns(turns, 12_300);
    });
  });
});
