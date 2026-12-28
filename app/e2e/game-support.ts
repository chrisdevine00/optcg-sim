/** Helpers for the M3 board flows: start a game, read the decision, and play a whole game. */
import { expect, type Page } from '@playwright/test';

const PNG = Buffer.from(
  'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNkYAAAAAYAAjCB0C8AAAAASUVORK5CYII=',
  'base64',
);
const IMAGES =
  /https:\/\/(optcgapi\.com|limitlesstcg\.nyc3\.cdn\.digitaloceanspaces\.com|optcg-api\.arjunbansal-ai\.workers\.dev)\/.*/;

/** Tests never touch the network or Bandai art: a generated 1×1 PNG stands in. */
export async function serveArt(page: Page) {
  await page.route(IMAGES, (r) => r.fulfill({ status: 200, contentType: 'image/png', body: PNG }));
}

/**
 * The flows were written against the first meta list (Rocks). Since 2026-12-04 Setup opens with the
 * player's main deck, so a flow that names no deck names that list.
 */
export const FIRST_META = 'OP17-039-rocks%231';
export const withDeck = (query: string): string =>
  /(^|&)(p1|scenario|preset)=/.test(query) ? query : `p1=${FIRST_META}&${query}`;

/**
 * Every card lands on the board with fx-card-in (play/fx.css): it comes from 40 px higher, larger, and
 * overshoots, for 320 ms. `#decision` is there from the landing's first frame, so a place read then is
 * not where the card will be: a press on it hits the DON!! row above the hand, or nothing at all.
 */
export const landed = (page: Page) =>
  page.locator('.board').evaluate((board) =>
    Promise.allSettled(
      board
        .getAnimations({ subtree: true })
        .filter((a) => a.effect?.getComputedTiming().iterations !== Infinity)
        .map((a) => a.finished),
    ),
  );

/** Starts a game, and returns once its cards lie where they belong. (The game goes on meanwhile.) */
export async function startGame(page: Page, query: string) {
  await serveArt(page);
  // The M3/M4a flows were built against Rookie; since M5a the setup default is Pirate, so a flow
  // that names no opponent keeps Rookie explicitly (Pirate flows say opp=pirate).
  const q = /(^|&)opp=/.test(query) ? query : `${query}&opp=rookie`;
  await page.goto(`./play?${withDeck(q)}&start=1`);
  await expect(page.locator('#decision')).toBeVisible({ timeout: 15_000 });
  await landed(page);
}

/**
 * A click on a card shows its action bar (board.md §4.2, PD-9); "Attack" there starts targeting.
 * Call it right after clicking an attacker.
 */
export async function chooseAttack(page: Page) {
  await page.getByRole('menuitem', { name: /^Attack/ }).click();
}

/**
 * Declines an optional effect with the keyboard. The prompt takes the focus, on Use (or on Skip when
 * Use is unavailable), and Skip is one Shift+Tab before it. Tab alone gets there too, but only after
 * the whole page and every line of the log.
 */
export async function skipByKeyboard(page: Page) {
  const id = () => page.evaluate(() => document.activeElement?.id ?? '');
  await expect.poll(id).toMatch(/^(use|skip)-btn$/);
  if ((await id()) === 'use-btn') await page.keyboard.press('Shift+Tab');
  expect(await id()).toBe('skip-btn');
  await page.keyboard.press('Enter');
}

export const decisionKind = (page: Page) => page.locator('#decision').getAttribute('data-kind');

/** Waits until the screen's player owes a decision (or the game is over); returns its kind. */
export async function nextDecision(page: Page, timeout = 30_000): Promise<string> {
  const t0 = Date.now();
  for (;;) {
    const curtain = page.locator('.curtain button');
    if (await curtain.isVisible().catch(() => false)) await curtain.click();
    const k = await decisionKind(page);
    if (k && k !== 'waiting' && k !== 'none') return k;
    if (Date.now() - t0 > timeout) throw new Error(`No decision within ${timeout} ms (last: ${k})`);
    await page.waitForTimeout(40);
  }
}

/** One Main Phase: play what is affordable, give DON!! to the Leader, attack the Leader with all. */
export async function playMainPhase(page: Page) {
  // Play the first playable card, at most twice.
  for (let n = 0; n < 2; n++) {
    const card = page.locator('[data-zone="hand"][data-glyph="play"]').first();
    if (!(await card.count())) break;
    await card.click();
    const play = page.getByRole('menuitem', { name: /^Play/ });
    // A card whose effect has a cost that cannot be paid now asks for a second press ("plays for no
    // effect"); it is left in hand. One press would leave its bar open over the DON!! row.
    if (!(await play.count()) || /plays for no effect/.test((await play.textContent()) ?? '')) {
      await page.keyboard.press('Escape');
      break;
    }
    await play.click();
    await nextDecision(page);
    if ((await decisionKind(page)) === 'choose') await resolveChoose(page);
    if ((await decisionKind(page)) !== 'main') return;
  }
  // DON!! mode: give every active DON!! to the Leader.
  const row = page.locator('[data-zone="my-row"].rowbtn.legal, .costarea .rowbtn.legal').first();
  if (await row.count()) {
    await row.click();
    const leader = page.locator('[data-zone="my-row"].bc-leader');
    for (let i = 0; i < 12; i++) {
      if ((await leader.getAttribute('data-glyph')) !== 'don') break;
      await leader.click();
    }
    if ((await page.locator('#decision').getAttribute('data-mode')) === 'don')
      await page.locator('#don-done').click();
  }
  // Attack the Leader with everything that can.
  for (let n = 0; n < 6; n++) {
    if ((await decisionKind(page)) !== 'main') return;
    const attacker = page.locator('[data-glyph="attack"]').first();
    if (!(await attacker.count())) break;
    await attacker.click();
    await chooseAttack(page);
    // The Leader if it can be attacked, else a rested Character ([Rush: Character] cannot hit Leaders).
    const leader = page.locator('[data-zone="opp-row"].bc-leader[data-glyph="target"]');
    const target = (await leader.count())
      ? leader
      : page.locator('[data-zone="opp-chars"][data-glyph="target"]').first();
    if (!(await target.count())) {
      await page.keyboard.press('Escape');
      break;
    }
    await target.click();
    await page.locator('#confirm-attack').click();
    await nextDecision(page);
  }
  if ((await decisionKind(page)) === 'main') await page.locator('#endturn-btn').click();
}

export async function resolveChoose(page: Page) {
  const opt = page.locator('#decision .opts button').first();
  if (await opt.count()) await opt.click();
  // Card picks commit with Done; a named option (a mode, a DON!! location) acts on click.
  const done = page.locator('#choose-done');
  if (
    (await decisionKind(page)) === 'choose' &&
    (await done.count()) &&
    (await done.getAttribute('aria-disabled')) !== 'true'
  )
    await done.click();
}

/** Plays a whole game from the screen's side(s): every decision, until the game ends. */
/** What a whole game went through (hotseat effect decisions under the veil, review M3-35). */
export interface GameStats {
  veiledOwnDecisions: number;
}

export async function playToEnd(page: Page, maxDecisions = 2000): Promise<GameStats> {
  const stats: GameStats = { veiledOwnDecisions: 0 };
  for (let i = 0; i < maxDecisions; i++) {
    const k = await nextDecision(page);
    if (await page.locator('.hand-veil').count()) {
      // Under a hotseat veil nothing private renders: no hand card and no Life card.
      expect(await page.locator('.bc[data-zone="hand"]').count()).toBe(0);
      expect(await page.getByTestId('life-card').count()).toBe(0);
    }
    // A seat's own effect decision under the veil names that seat and never reads as the
    // opponent's; it is answered after showing the hand.
    const show = page.locator('#show-hand');
    if (await show.count()) {
      stats.veiledOwnDecisions++;
      await expect(page.locator('#decision-title')).toHaveText(/: your decision$/);
      await expect(page.locator('#decision')).not.toContainText('Your opponent is');
      await show.click();
    }
    switch (k) {
      case 'over':
        return stats;
      case 'chooseFirst':
        await page.locator('#first-btn').click();
        break;
      case 'mulligan':
        await page.locator('#keep-btn').click();
        break;
      case 'main':
        await playMainPhase(page);
        break;
      case 'block':
      case 'counter':
        // "Take the hit" is always on offer in a defence (UX-R2).
        await expect(page.locator('#take-hit')).toBeVisible();
        await page.locator('#take-hit').click();
        break;
      case 'trigger':
        await page.locator('#trigger-hand').click();
        break;
      case 'choose':
        await resolveChoose(page);
        break;
      case 'optional':
        // Card effects (M4a): decline optional effects, so the game is decided by the base rules.
        await page.locator('#skip-btn').click();
        break;
      case 'order':
        await page.locator('#order-0').click();
        break;
      default:
        throw new Error(`Unexpected decision ${k}`);
    }
    await page.waitForTimeout(20);
  }
  throw new Error('The game did not end');
}

/**
 * Pack opening: presses "Show the cards" unless the tear has already ended by itself. Looked at and
 * pressed in one step in the page: the same button then becomes "Next card", and a Playwright click
 * that began on the first name waits the button's short hold out and lands on the second.
 */
export async function showCards(page: Page) {
  const pack = page.getByTestId('pack-opening');
  await pack.evaluate((el) => {
    if (el.getAttribute('data-phase') === 'tear')
      el.querySelector<HTMLButtonElement>('.pk-controls .btn.primary')!.click();
  });
  await expect(pack).toHaveAttribute('data-phase', 'cards');
}

/** Which of these are covered by something else, or outside their panel, at any sampled point. */
export async function covered(page: Page, selectors: string[]): Promise<string[]> {
  return page.evaluate((sels) => {
    const bad: string[] = [];
    for (const sel of sels)
      for (const el of document.querySelectorAll<HTMLElement>(sel)) {
        const r = el.getBoundingClientRect();
        if (r.width === 0 || r.height === 0) continue;
        for (const fx of [0.05, 0.5, 0.95])
          for (const fy of [0.1, 0.5, 0.9]) {
            const x = r.left + r.width * fx;
            const y = r.top + r.height * fy;
            // A passing preview takes no pointer, so its box is tested, not the hit.
            const d = document.querySelector('.dock')?.getBoundingClientRect();
            const under = !!d && x > d.left && x < d.right && y > d.top && y < d.bottom;
            const hit = document.elementFromPoint(x, y);
            if (under || !hit || !(el.contains(hit) || hit.contains(el)))
              bad.push(`${sel} "${(el.textContent ?? '').trim().slice(0, 30)}" at ${fx},${fy}`);
          }
      }
    return bad;
  }, selectors);
}
