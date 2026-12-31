/**
 * The playmat around the moves (design 2026-12-26): a game to its ending and what comes after, two
 * players on one iPad, a card held to read it, the iPad turned in the middle of a move, the effects
 * that ask, Watch, and Escape.
 */
import { expect, test, type Page } from '@playwright/test';
import { nextDecision, serveArt } from './game-support.ts';
import { settledBox } from './support/drag.ts';
import { press, spotOn } from './support/finger.ts';
import {
  box,
  hit,
  inside,
  matGame,
  openMat,
  SCREENS,
  takeHitsWhileReading,
} from './support/mat.ts';

const LATE = 'scenario=late&seed=7&speed=4';
const FILLER = 'ST05-007';
const many = (id: string, n: number) => Array.from({ length: n }, () => id);
const json = (s: object) =>
  `scenario=json:${Buffer.from(JSON.stringify(s)).toString('base64url')}&speed=4`;
const HAND = '.mc[data-zone="hand"]';
const MY_LEADER = '.mc[data-zone="my-row"].bc-leader';
const THEIR_LEADER = '.mc[data-zone="opp-row"].bc-leader';
const TURNED = { width: 834, height: 1107 };
const decision = (page: Page) => page.locator('#decision');
const buttons = (page: Page) => page.locator('.bar-btns button');
/** (A question's buttons take no tap in the first half second.) */
const ready = (page: Page, sel: string) => page.locator(`${sel}:not([data-waits])`);

test.describe.configure({ mode: 'parallel' });
test.use({ hasTouch: true });
test.beforeEach(({ page: _page }, info) => {
  test.skip(info.project.name !== '720p', 'sets its own sizes: one run is enough');
});

/** Answers whatever is asked, plainly, until the game is over. */
async function playOn(page: Page) {
  for (let i = 0; i < 200; i++) {
    const k = await nextDecision(page, 60_000);
    if (k === 'over') return;
    const press = async (sel: string) => {
      await ready(page, sel)
        .first()
        .click({ timeout: 3000 })
        .catch(() => {});
    };
    if (k === 'main') {
      const attacker = page.locator('.mc[data-glyph="attack"]').first();
      if (await attacker.count()) {
        await attacker.click();
        const target = page.locator('.mc[data-glyph="target"]').last();
        if (await target.count()) {
          await target.click();
          await press('#confirm-attack');
          continue;
        }
        await page.keyboard.press('Escape');
      }
      await press('#endturn-btn');
    } else if (k === 'block' || k === 'counter') {
      await page.locator('.bar-btns button', { hasText: 'Take the hit' }).click();
      const lose = page.locator('.bar-btns .bbtn.red:not([data-waits])');
      if (await lose.isVisible().catch(() => false)) await lose.click();
      else if (await page.locator('.bar-btns .bbtn.red').count()) await lose.click();
    } else if (k === 'optional') await press('#skip-btn');
    else if (k === 'trigger') await press('#trigger-hand');
    else if (await page.locator('#option-0').count()) await press('#option-0');
    else {
      const pick = page.locator('.mat .mc.legal, .mat-tray .legal').first();
      if (await pick.count()) await pick.click();
      await press('#choose-done');
    }
    await page.waitForTimeout(60);
  }
  throw new Error('The game did not end');
}

test('a whole game: the ending, the last board, and a rematch', async ({ page }) => {
  test.setTimeout(180_000);
  await openMat(page, 'scenario=lethal&speed=4', undefined, { 'optcg.intro.v1': 'on' });
  await playOn(page);
  const ending = page.getByTestId('ending');
  await expect(ending).toBeVisible();
  await expect(ending).toContainText(/You (win|lose)/i);
  await page.locator('.ve-back').click();
  await expect(ending).toHaveCount(0);
  await expect(page.locator('.bar-label')).toHaveText(/You (win|lose)/i);
  await page.locator('#rematch-btn').click();
  await expect(page.locator('#first-btn, #keep-btn, .bar-label').first()).toBeVisible();
  await expect(page.locator('.bar-label')).not.toHaveText(/You (win|lose)/i);
});

for (const [name, size] of SCREENS)
  test(`${name}: the first choices of a game, all in sight`, async ({ page }) => {
    await openMat(page, 'p1=training%3Afranky-base&p2=OP17-039-rocks%231&seed=7&speed=4', size);
    const window = { x: 0, y: 0, ...size };
    const seen = async () => {
      const all = await Promise.all((await buttons(page).all()).map(box));
      for (const b of all) expect(inside(b, window)).toBe(true);
    };
    if ((await nextDecision(page)) === 'chooseFirst') {
      await seen();
      await ready(page, '#first-btn').click();
    }
    expect(await nextDecision(page)).toBe('mulligan');
    await seen();
    // Five whole cards, side by side, none under the bar.
    const cards = page.locator('.mat-tray .bc, .bc-spread');
    await expect(cards).toHaveCount(5);
    const bar = await box(page.locator('.mat-bar'));
    for (const c of await cards.all()) {
      const b = await settledBox(c);
      expect(inside(b, window)).toBe(true);
      expect(hit(b, bar)).toBe(false);
    }
    await ready(page, '#keep-btn').click();
    await expect(page.getByTestId('end-turn')).toBeVisible();
  });

test('two players on one iPad: the hand is hidden until it is tapped, and again after', async ({
  page,
}) => {
  await openMat(page, 'scenario=defend&speed=4');
  expect(await nextDecision(page)).toBe('main');
  await page.locator(MY_LEADER).tap();
  await page.locator(THEIR_LEADER).tap();
  await page.locator('#confirm-attack').tap();
  expect(await nextDecision(page)).toBe('block');
  const veil = page.locator('.hand-veil');
  await expect(veil).toBeVisible();
  await expect(page.locator(HAND)).toHaveCount(0);
  await veil.tap();
  const counters = page.locator(`${HAND}[data-glyph="play"]`);
  await expect(counters).toHaveCount(4);
  const number = page.getByTestId('battle-number');
  const was = await number.innerText();
  await counters.first().tap();
  await expect(number).not.toHaveText(was);
  await ready(page, '.bar-btns .bbtn:last-child').tap();
  await expect(page.locator(HAND)).toHaveCount(0);
});

test('a card held opens its details, and the lift leaves them open and does nothing else', async ({
  page,
}) => {
  for (const [, size] of SCREENS) {
    await matGame(page, LATE, size);
    const card = page.locator(`${HAND}[data-glyph="play"]`).first();
    const f = await press(page, await spotOn(card), 'real');
    const held = page.locator('.dock.pinned');
    await expect(held).toBeVisible();
    await f.up();
    await page.waitForTimeout(100);
    await expect(held).toBeVisible();
    expect(inside(await box(held), { x: 0, y: 0, ...size })).toBe(true);
    await held.getByRole('button', { name: 'Close (Escape)' }).tap();
    await expect(held).toHaveCount(0);
    await expect(page.locator('.mc.selected')).toHaveCount(0);
    await expect(page.getByTestId('end-turn')).toBeVisible();
  }
});

test('nothing hidden is shown by holding it', async ({ page }) => {
  await matGame(page, LATE);
  for (const sel of ['.board .z.life', '.board .z.deck', '.board .opphand'])
    for (const l of await page.locator(sel).all()) {
      const f = await press(page, await spotOn(l), 'real');
      await page.waitForTimeout(600);
      await expect(page.locator('.dock'), sel).toHaveCount(0);
      await f.cancel();
    }
});

test('the iPad is turned in the middle of an attack, and of a trash: both are still there', async ({
  page,
}) => {
  await matGame(page, LATE);
  await page.locator(MY_LEADER).tap();
  await page.locator(THEIR_LEADER).tap();
  await expect(page.locator('#confirm-attack')).toBeVisible();
  await page.setViewportSize(TURNED);
  await expect(page.locator('.board.upright')).toHaveCount(1);
  await expect(page.locator('#confirm-attack')).toBeInViewport();
  // The arrow goes from one to the other where they are now.
  const from = await settledBox(page.locator(MY_LEADER));
  const to = await settledBox(page.locator(THEIR_LEADER));
  const arrow = await box(page.locator('.attack-arrow path').first());
  expect(hit(arrow, from) || hit(arrow, to)).toBe(true);
  await page.keyboard.press('Escape');
  await page.keyboard.press('Escape');
  await expect(page.getByTestId('end-turn')).toBeVisible();
});

test('a search: its cards are laid out, the choice is a tap, and one button takes it', async ({
  page,
}) => {
  const search = json({
    ...{ mode: 'ai', seed: 9, turn: 3, activePlayer: 'p1', firstPlayer: 'p1' },
    p1: {
      leader: 'OP17-058',
      life: many(FILLER, 3),
      hand: ['OP17-089', FILLER],
      costArea: { active: 6, rested: 2 },
      deck: [FILLER, 'OP17-094', FILLER, ...many(FILLER, 10)],
    },
    p2: { leader: 'ST04-001', life: many(FILLER, 2), hand: [], deck: many('OP01-012', 10) },
  });
  for (const [, size] of SCREENS) {
    await matGame(page, search, size);
    await page.locator(`${HAND}[data-card="OP17-089"]`).click({ position: { x: 20, y: 14 } });
    await ready(page, '.bar-btns .bbtn.gold').click();
    if ((await nextDecision(page)) === 'optional') await ready(page, '#use-btn').click();
    await expect(decision(page)).toHaveAttribute('data-kind', 'choose');
    const cards = page.locator('.mat-tray .bc');
    await expect(cards.first()).toBeVisible();
    for (const c of await cards.all())
      expect(inside(await settledBox(c), { x: 0, y: 0, ...size })).toBe(true);
    await page.locator('.mat-tray .bc[data-card="OP17-094"]').click();
    await ready(page, '#choose-done').click();
    await expect(page.locator(`${HAND}[data-card="OP17-094"]`)).toHaveCount(1);
  }
});

test('Escape puts away the topmost thing only', async ({ page }) => {
  await matGame(page, LATE);
  await page.locator(`${HAND}[data-glyph="play"]`).first().click();
  const play = page.locator('.bar-btns .bbtn.gold', { hasText: 'Play' });
  await expect(play).toBeVisible();
  await page.getByRole('button', { name: 'Game menu' }).click();
  await expect(page.locator('.game-menu')).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(page.locator('.game-menu')).toHaveCount(0);
  await expect(play).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(play).toHaveCount(0);
  await expect(page.getByTestId('end-turn')).toBeVisible();
});

test('Watch: the bar plays, stops and steps, and the reasons open over the mat', async ({
  page,
}) => {
  await page.addInitScript(() => window.localStorage.setItem('optcg.playmat.v1', 'on'));
  await serveArt(page);
  for (const [, size] of SCREENS.slice(0, 3)) {
    await page.setViewportSize(size);
    await page.goto(
      './watch?a=training%3Afranky-base&b=training%3Afranky-gp&ta=rookie&tb=rookie&seed=7&start=1',
    );
    const bar = page.locator('.mat-bar');
    await expect(bar).toHaveCount(1, { timeout: 30_000 });
    const next = bar.locator('#next-btn');
    await expect(next).toBeEnabled({ timeout: 30_000 });
    await next.click();
    await expect(page.getByTestId('mat-last')).not.toBeEmpty({ timeout: 30_000 });
    for (const b of await buttons(page).all())
      expect(inside(await box(b), { x: 0, y: 0, ...size })).toBe(true);
    await bar.locator('#reasons-btn').click();
    const drawer = page.getByRole('dialog', { name: 'Reasons and notes' });
    await expect(drawer).toBeInViewport();
    await page.keyboard.press('Escape');
    await expect(drawer).toHaveCount(0);
    await bar.locator('#play-btn').click();
    await expect(bar.locator('#pause-btn')).toBeVisible();
    await bar.locator('#pause-btn').click();
    await expect(bar.locator('#play-btn')).toBeVisible();
  }
});

test('a hit while a card is being read leaves the game on the mat', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.addInitScript(() => {
    window.localStorage.setItem('optcg.playmat.v1', 'on');
    // As in Safari: a card on the shaking board is somewhere else each time it is measured, also
    // within one step of the page. (Chromium holds it still there; ipad-smoke.spec.ts has WebKit.)
    const real = Element.prototype.getBoundingClientRect;
    let n = 0;
    Element.prototype.getBoundingClientRect = function () {
      const r = real.call(this);
      const shakes = this.matches('.mc') && this.closest('[data-hit]');
      return shakes ? new DOMRect(r.x + (++n % 7), r.y, r.width, r.height) : r;
    };
  });
  await takeHitsWhileReading(page);
});

for (const [how, active, turn] of [
  ['won', 'p1', 3],
  ['lost', 'p2', 4],
] as const)
  test(`a game that is ${how}: the last hit shows once, not again as cards are looked at`, async ({
    page,
  }) => {
    const side = (leader: string, more: object) => ({
      ...{ leader, life: [], hand: [], characters: many('OP01-025', 2) },
      ...{ deck: many('OP01-012', 20), ...more },
    });
    const spec = json({
      ...{ mode: 'ai', seed: 9, turn, activePlayer: active, firstPlayer: 'p1' },
      // (With a Counter in hand the hit is asked about.)
      p1: side('ST01-001', { hand: many('OP01-012', 4) }),
      p2: side('ST04-001', {}),
    });
    await openMat(page, spec, { width: 1440, height: 900 });
    await nextDecision(page);
    const board = page.locator('.board.mat');
    // Every start of a hit: the board is marked with `data-hit` for as long as one shows.
    await board.evaluate((b) => {
      const w = window as unknown as { hits: number };
      w.hits = 0;
      new MutationObserver((all) => {
        w.hits += all.filter((m) => m.oldValue === null).length;
      }).observe(b, { attributeFilter: ['data-hit'], attributeOldValue: true });
    });
    const hits = () => page.evaluate(() => (window as unknown as { hits: number }).hits);
    await playOn(page);
    await expect(board).toHaveAttribute('data-lost', how === 'won' ? 'them' : 'me');
    await expect(board).not.toHaveAttribute('data-hit');
    expect(await hits()).toBe(1);
    for (const sel of [THEIR_LEADER, MY_LEADER, `${HAND} >> nth=0`]) {
      await page.locator(sel).hover();
      await expect(page.locator('.dock')).toBeVisible();
      expect(await hits(), sel).toBe(1);
    }
  });
