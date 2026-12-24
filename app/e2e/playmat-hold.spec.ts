/**
 * Playmat mode's full-size card (src/play/mat/MatHold.tsx): a finger held on a face-up card shows it,
 * and the lift closes it and does nothing else. HOLD_SAFARI=1 sends every touch by hand, for a run in
 * WebKit.
 */
import { expect, test, type Locator, type Page } from '@playwright/test';
import { SCENARIOS } from '../src/play/setup/scenarios.ts';
import { chooseAttack, nextDecision, serveArt, startGame } from './game-support.ts';
import { BOTH, box, hit, inside, matGame, openMat, SIDEWAYS, UPRIGHT } from './support/mat.ts';
import { settledBox } from './support/drag.ts';
import { penHover, penPress, press as pressAs, spotOn } from './support/finger.ts';

const HOW = process.env.HOLD_SAFARI ? 'safari' : 'real';
const press = (page: Page, at: { x: number; y: number }, how: 'real' | 'safari' = HOW) =>
  pressAs(page, at, how);

const json = (s: unknown) =>
  `scenario=json:${Buffer.from(JSON.stringify(s)).toString('base64url')}`;
const FILLER = 'ST05-007';
const many = (id: string, n: number) => Array.from({ length: n }, () => id);
const up = (card: string) => ({ card, faceUp: true });

/** Something face up in every place, on both sides. */
const table = () => {
  const s = structuredClone(SCENARIOS['late']!) as unknown as Record<
    'p1' | 'p2',
    Record<string, unknown>
  >;
  Object.assign(s.p1, {
    characters: [{ card: 'OP17-040', rested: true }, 'OP17-044'],
    stage: 'OP06-041',
    trash: ['OP17-046', 'OP17-052'],
    life: [up('OP17-050'), FILLER],
  });
  Object.assign(s.p2, {
    leader: { card: 'OP17-058', rested: true },
    characters: [{ card: 'EB04-031', rested: true }, 'OP17-074'],
    stage: 'OP08-020',
    trash: ['OP17-073'],
    life: [up('OP17-075'), FILLER],
  });
  return `${json(s)}&seed=7&speed=step`;
};
const side = (p: object, q: object, mode = 'ai') =>
  json({ mode, seed: 9, turn: 3, activePlayer: 'p1', firstPlayer: 'p1', p1: p, p2: q });
const THEM = { leader: 'ST04-001', life: many(FILLER, 2), hand: [], deck: many('OP01-012', 10) };
/** Saul searches the top cards of the deck for an {Elbaph} card. */
const SEARCH = side(
  {
    leader: 'OP17-058',
    life: many(FILLER, 3),
    hand: ['OP17-089', FILLER],
    costArea: { active: 6, rested: 2 },
    deck: [FILLER, 'OP17-094', FILLER, ...many(FILLER, 10)],
  },
  THEM,
);
/** Pirates Docking Six plays a Character from a trash of `n` more cards. */
const fromTrash = (n: number) =>
  side(
    {
      leader: 'OP17-058',
      life: many(FILLER, 3),
      hand: ['OP15-088', FILLER],
      trash: ['OP04-007', 'OP15-089', ...many('OP04-007', n)],
      costArea: { active: 6, rested: 0 },
      deck: many(FILLER, 13),
    },
    THEM,
  );

test.describe.configure({ mode: 'parallel' });
test.use({ hasTouch: true, isMobile: true });
test.beforeEach(({ page: _page }, info) => {
  test.skip(info.project.name !== '720p', 'sets its own sizes: one run is enough');
});

const LATE_HAND = 'scenario=late&seed=7&speed=step';
const hold = (page: Page) => page.locator('.mat-hold');
const MY_LEADER = '[data-zone="my-row"].bc-leader';
const OPP_LEADER = '[data-zone="opp-row"].bc-leader';
const HAND = '[data-zone="hand"].bc';
const sheetCards = (page: Page) => page.locator('.mat-sheet-cards .bc');

/** What a tap could have changed. */
const state = (page: Page) =>
  page.evaluate(() => ({
    decision: document.querySelector('#decision')?.getAttribute('data-kind'),
    mode: document.querySelector('#decision')?.getAttribute('data-mode'),
    selected: document.querySelectorAll('.bc.selected, .bc.raised').length,
    bars: document.querySelectorAll('.actionbar').length,
    docks: document.querySelectorAll('.dock').length,
    dialogs: document.querySelectorAll('[role="dialog"]').length,
    sheet: document.querySelector('.decision.sheet')?.textContent ?? null,
    spread: document.querySelectorAll('.bc-spread').length,
    battle: document.querySelector('.decision.floating')?.textContent ?? null,
  }));

/** Holds it: the card shows, whole and large. Lifts: it is gone, and nothing else happened. */
async function shows(page: Page, l: Locator, id: string, how = HOW) {
  const at = await spotOn(l);
  const before = await state(page);
  const f = await press(page, at, how as 'real' | 'safari');
  await expect(hold(page), id).toBeVisible();
  await expect(hold(page)).toHaveCount(1);
  await expect(hold(page).locator('.dock-info')).toContainText(`${id} ·`);
  const face = await box(hold(page).locator('.face'));
  // Upright, whatever way the card lies.
  expect(face.height / face.width).toBeCloseTo(88 / 63, 1);
  await f.up();
  await expect(hold(page), id).toHaveCount(0);
  // (Longer than a click takes to arrive.)
  await page.waitForTimeout(100);
  expect(await state(page), id).toEqual(before);
}

async function tap(page: Page, l: Locator) {
  const f = await press(page, await spotOn(l));
  await f.up();
}

async function showsNothing(page: Page, l: Locator, what: string) {
  const f = await press(page, await spotOn(l));
  await page.waitForTimeout(700);
  await expect(hold(page), what).toHaveCount(0);
  await f.cancel();
}

async function openSheet(page: Page, query: string, id: string, size = SIDEWAYS) {
  await matGame(page, `${query}&speed=4`, size);
  await page.locator(`${HAND}[data-card="${id}"]`).tap({ position: { x: 30, y: 14 } });
  await page.getByRole('menuitem', { name: /^Play/ }).tap();
  if ((await nextDecision(page)) === 'optional') await page.locator('#use-btn').tap();
  await expect(page.locator('#decision')).toHaveAttribute('data-kind', 'choose');
  await expect(sheetCards(page).first()).toBeVisible();
}

for (const [name, size] of BOTH) {
  const window = { x: 0, y: 0, ...size };

  test(`${name}: holding your Leader shows it full size, and the rest is dimmed`, async ({
    page,
  }) => {
    await matGame(page, table(), size);
    const f = await press(page, await spotOn(page.locator(MY_LEADER)));
    await expect(hold(page)).toBeVisible();
    await expect(hold(page).locator('.dock-name')).toHaveText('Rocks.D.Xebec');
    await expect(hold(page).locator('.dock-text')).toContainText(
      'Reveal 1 card from the top of your deck',
    );
    await expect(hold(page).locator('.dock-moves')).toContainText('Attack');
    await expect(hold(page)).toContainText('Let go to close');
    const panel = await box(hold(page));
    expect(inside(panel, window)).toBe(true);
    expect(await box(page.locator('.mat-hold-dim'))).toMatchObject(size);
    // The scan is as large as fits: the window's height sideways, over half its width upright.
    const face = await box(hold(page).locator('.face'));
    if (name === 'sideways') expect(face.height).toBeGreaterThan(size.height * 0.88);
    else expect(face.width).toBeGreaterThan(size.width * 0.55);
    // The words are beside it, never over it.
    const words = await box(hold(page).locator('.dock-text'));
    expect(words.x).toBeGreaterThanOrEqual(face.x + face.width);
    // It is for the eyes only: nothing to press or read out, and no id twice.
    await expect(hold(page)).toHaveAttribute('aria-hidden', 'true');
    await expect(hold(page).locator('button, [tabindex]')).toHaveCount(0);
    const ids = await page.locator('[id]').evaluateAll((els) => els.map((e) => e.id));
    expect(ids.length).toBe(new Set(ids).size);
    await f.up();
    await expect(hold(page)).toHaveCount(0);
    await expect(page.locator('.mat-hold-dim')).toHaveCount(0);
  });

  test(`${name}: every face-up card on the board, on both sides`, async ({ page }) => {
    await matGame(page, table(), size);
    for (const [sel, id] of [
      [OPP_LEADER, 'OP17-058'],
      ['[data-zone="opp-chars"].bc.rested', 'EB04-031'],
      ['[data-zone="opp-chars"].bc:not(.rested)', 'OP17-074'],
      ['[data-zone="my-chars"].bc.rested', 'OP17-040'],
      ['[data-zone="opp-row"].bc-stage', 'OP08-020'],
      ['[data-zone="my-row"].bc-stage', 'OP06-041'],
      ['[data-zone="opp-row"].lface', 'OP17-075'],
      ['[data-zone="my-row"].lface', 'OP17-050'],
      [`${HAND}[data-card="OP17-055"]`, 'OP17-055'],
    ] as const)
      await shows(page, page.locator(sel), id);
    // The top of each trash; the lift does not open the viewer.
    const piles = page.locator('.board .z.trash');
    for (const i of [0, 1]) await showsTop(page, piles.nth(i));
  });

  test(`${name}: nothing is shown for a hidden card`, async ({ page }) => {
    await matGame(page, table(), size);
    for (const [sel, n] of [
      ['.board .z.life', 2],
      ['.board .z.deck', 2],
      ['.board .opphand', 1],
      ['.board .z.dondeck', 1],
    ] as const) {
      const all = page.locator(sel);
      expect(await all.count(), sel).toBeGreaterThanOrEqual(n);
      for (const l of await all.all()) await showsNothing(page, l, sel);
    }
    // A hold still works afterwards.
    await shows(page, page.locator(MY_LEADER), 'OP17-039');
  });

  test(`${name}: the opening hand and the spread hand`, async ({ page }) => {
    await openMat(page, 'p1=training%3Afranky-base&p2=OP17-039-rocks%231&seed=7', size);
    if ((await nextDecision(page)) === 'chooseFirst') await page.locator('#first-btn').tap();
    expect(await nextDecision(page)).toBe('mulligan');
    const card = page.locator('.bc-spread').nth(1);
    await shows(page, card, (await card.getAttribute('data-card'))!);

    const s = structuredClone(SCENARIOS['late']!);
    s.p1.hand = many('OP17-046', 12);
    await matGame(page, `${json(s)}&seed=7&speed=step`, size);
    await page.locator('.hand-out').tap();
    await expect(page.locator('.bc-spread')).toHaveCount(12);
    await shows(page, page.locator('.bc-spread').nth(5), 'OP17-046');
  });

  test(`${name}: a sheet's cards, those that cannot be chosen too`, async ({ page }) => {
    await openSheet(page, SEARCH, 'OP17-089', size);
    await shows(page, sheetCards(page).and(page.locator('.off')).first(), FILLER);
    await shows(page, sheetCards(page).and(page.locator('[data-card="OP17-094"]')), 'OP17-094');
  });

  test(`${name}, hotseat: a veiled hand stays hidden; a staged Counter stays staged; the Life card shows`, async ({
    page,
  }) => {
    await openMat(page, 'scenario=defend&speed=4', size);
    expect(await nextDecision(page)).toBe('main');
    await page.locator(MY_LEADER).tap();
    await chooseAttack(page);
    await page.locator(OPP_LEADER).tap();
    await page.locator('#confirm-attack').tap();
    expect(await nextDecision(page)).toBe('block');
    await showsNothing(page, page.locator('.hand-veil'), 'the veil');
    await expect(page.locator('.hand-veil')).toBeVisible();
    await tap(page, page.locator('.hand-veil'));
    const counter = page.locator('[data-zone="hand"][data-glyph="play"]').first();
    await shows(page, counter, (await counter.getAttribute('data-card'))!);
    // Staged by a tap, it stays staged through a hold (`shows` compares the whole panel).
    const unstaged = (await state(page)).battle;
    await tap(page, counter);
    await expect.poll(async () => (await state(page)).battle).not.toBe(unstaged);
    await shows(page, counter, (await counter.getAttribute('data-card'))!);

    await page.locator('#take-hit').tap();
    expect(await nextDecision(page)).toBe('trigger');
    await showsNothing(page, page.locator('.hand-veil'), 'the veil over the Life card');
    await tap(page, page.locator('.hand-veil'));
    await expect(page.getByTestId('life-card')).toBeVisible();
    const name = await page.getByTestId('life-card').locator('b').innerText();
    const f = await press(page, await spotOn(page.locator('.life-face')));
    await expect(hold(page).locator('.dock-name')).toHaveText(name);
    await f.up();
    await expect(hold(page)).toHaveCount(0);
    await expect(page.getByTestId('life-card')).toBeVisible();
  });

  test(`${name}: the Trash viewer's cards are held, and its list scrolls`, async ({ page }) => {
    const s = structuredClone(SCENARIOS['late']!);
    s.p1.trash = many('OP17-046', 60);
    await matGame(page, `${json(s)}&seed=7&speed=step`, size);
    await page.locator('.board .z.trash').nth(1).tap();
    const viewer = page.getByRole('dialog', { name: /trash ·/ });
    const row = viewer.locator('.trash-list li').nth(4);
    await shows(page, row.locator('button'), 'OP17-046');
    await shows(page, row, 'OP17-046');
    await scrolls(page, viewer.locator('.trash-list'), row);
  });

  test(`${name}: a sheet that scrolls still does`, async ({ page }) => {
    await openSheet(page, fromTrash(28), 'OP15-088', size);
    await scrolls(page, page.locator('.decision.sheet .dec-body'), sheetCards(page).nth(3));
  });
}

async function showsTop(page: Page, pile: Locator) {
  const before = await state(page);
  const f = await press(page, await spotOn(pile));
  await expect(hold(page)).toBeVisible();
  await expect(hold(page).locator('.dock-info')).toContainText(/OP17-0(46|52|73) ·/);
  await f.up();
  await expect(hold(page)).toHaveCount(0);
  await page.waitForTimeout(100);
  expect(await state(page)).toEqual(before);
}

/** A finger that moves at once scrolls it and holds nothing; one that holds first scrolls nothing. */
async function scrolls(page: Page, list: Locator, card: Locator) {
  test.skip(HOW === 'safari', 'scrolling needs the browser’s own touch input');
  const top = () => list.evaluate((e) => Math.round(e.scrollTop));
  expect(await list.evaluate((e) => e.scrollHeight - e.clientHeight)).toBeGreaterThan(200);
  const at = await spotOn(card);
  const f = await press(page, at);
  await expect(hold(page)).toBeVisible();
  await f.move({ x: at.x, y: at.y - 150 });
  await expect(hold(page)).toBeVisible();
  expect(await top()).toBe(0);
  await f.up();
  await expect(hold(page)).toHaveCount(0);

  const g = await press(page, at);
  await g.move({ x: at.x, y: at.y - 150 });
  await page.waitForTimeout(600);
  await expect(hold(page)).toHaveCount(0);
  expect(await top()).toBeGreaterThan(60);
  await g.up();
}

test('a move before the hold is a drag; once the card shows, a move does nothing', async ({
  page,
}) => {
  await matGame(page, 'scenario=late&seed=7&speed=step');
  const card = page.locator('[data-zone="hand"][data-glyph="play"]').first();
  const at = await spotOn(card);
  const f = await press(page, at);
  await f.move({ x: at.x, y: at.y - 20 }, 3);
  await expect(page.locator('.board')).toHaveAttribute('data-dragging', 'play');
  await page.waitForTimeout(600);
  await expect(hold(page)).toHaveCount(0);
  await f.cancel();
  await expect(page.locator('.drag-ghosts > *')).toHaveCount(0);

  const g = await press(page, await spotOn(card));
  await expect(hold(page)).toBeVisible();
  await g.move({ x: at.x, y: 400 });
  await expect(hold(page)).toBeVisible();
  await expect(page.locator('.board')).not.toHaveAttribute('data-dragging', /./);
  await expect(page.locator('.drag-ghosts > *')).toHaveCount(0);
  const hand = await page.locator(HAND).count();
  await g.up();
  await expect(hold(page)).toHaveCount(0);
  expect(await page.locator(HAND).count()).toBe(hand);
});

test('the click Safari sends after a long press does nothing, and the next tap works at once', async ({
  page,
}) => {
  await matGame(page, table());
  await shows(page, page.locator(MY_LEADER), 'OP17-039', 'safari');
  await shows(page, page.locator('.board .z.trash').nth(1), 'OP17-046', 'safari');
  // No click followed the lift this time: the next tap is not the one that is swallowed.
  const at = await spotOn(page.locator(MY_LEADER));
  const f = await press(page, at);
  await expect(hold(page)).toBeVisible();
  await page.waitForTimeout(400);
  await f.up();
  const g = await press(page, at, 'safari');
  await g.up();
  await expect(page.getByRole('menuitem', { name: /^Attack/ })).toBeVisible();

  await page.keyboard.press('Escape');
  await openSheet(page, SEARCH, 'OP17-089');
  await shows(page, sheetCards(page).and(page.locator('.legal')).first(), 'OP17-094', 'safari');
});

test('it never sticks: each way a press can end closes it', async ({ page }) => {
  await matGame(page, table());
  const at = await spotOn(page.locator(MY_LEADER));
  const before = await state(page);
  for (const [what, end] of [
    ['a second finger', (f) => f.second({ x: 300, y: 300 })],
    ['the browser takes the touch', (f) => f.cancel()],
    [
      'the window loses the focus',
      () => page.evaluate(() => window.dispatchEvent(new Event('blur'))),
    ],
    [
      'the page is hidden',
      () =>
        page.evaluate(() => {
          Object.defineProperty(document, 'visibilityState', {
            value: 'hidden',
            configurable: true,
          });
          document.dispatchEvent(new Event('visibilitychange'));
          delete (document as { visibilityState?: unknown }).visibilityState;
        }),
    ],
  ] as [string, (f: Awaited<ReturnType<typeof press>>) => Promise<unknown>][]) {
    const f = await press(page, at);
    await expect(hold(page), what).toBeVisible();
    await end(f);
    await expect(hold(page), what).toHaveCount(0);
    // It does not come back while the finger is still down, and lifting that finger does nothing.
    await page.waitForTimeout(600);
    await expect(hold(page), what).toHaveCount(0);
    if (!what.includes('browser')) await f.up();
    await page.waitForTimeout(100);
    expect(await state(page), what).toEqual(before);
  }
  const f = await press(page, at);
  await expect(hold(page)).toBeVisible();
  await page.setViewportSize(UPRIGHT);
  await expect(hold(page)).toHaveCount(0);
  await f.cancel();
  await expect(page.locator('.board.upright')).toHaveCount(1);
  await shows(page, page.locator(MY_LEADER), 'OP17-039');
});

for (const how of ['real', 'safari'] as const)
  test(`the mat goes off while a card is held: the lift does nothing, the next tap works (${how})`, async ({
    page,
  }) => {
    test.skip(HOW === 'safari' && how === 'real', 'the browser’s own touch input is Chromium’s');
    await matGame(page, table());
    const leader = page.locator(MY_LEADER);
    const f = await press(page, await spotOn(leader), how);
    await expect(hold(page)).toBeVisible();
    // (Too small for the mat: the normal layout.)
    await page.setViewportSize({ width: 1280, height: 600 });
    await expect(page.locator('.mat-plate')).toHaveCount(0);
    await expect(hold(page)).toHaveCount(0);
    await f.up();
    await page.waitForTimeout(100);
    await expect(page.locator('.actionbar, .dock, .bc.selected')).toHaveCount(0);
    const g = await press(page, await spotOn(leader), how);
    await g.up();
    await expect(page.getByRole('menuitem', { name: /^Attack/ })).toBeVisible();
    // Nothing of it is left: a long press is the normal layout's again.
    await page.keyboard.press('Escape');
    const k = await press(page, await spotOn(leader), how);
    await expect(page.getByRole('dialog', { name: /^Card details: / })).toBeVisible();
    await k.up();
  });

test('the mat goes off while a card is held, and no click comes: a later one is not swallowed', async ({
  page,
}) => {
  test.skip(HOW === 'safari', 'a lift by hand always sends one');
  await matGame(page, table());
  const f = await press(page, await spotOn(page.locator(MY_LEADER)));
  await expect(hold(page)).toBeVisible();
  await page.setViewportSize({ width: 1280, height: 600 });
  await expect(page.locator('.mat-plate')).toHaveCount(0);
  await f.up();
  await page.waitForTimeout(700);
  // (A click with no press before it, as a screen reader sends.)
  await page.locator(MY_LEADER).evaluate((e: HTMLElement) => e.click());
  await expect(page.getByRole('menuitem', { name: /^Attack/ })).toBeVisible();
});

test('the mat goes off while a card is held, and its end never comes: the next press ends it', async ({
  page,
}) => {
  await matGame(page, table());
  // (By hand: nothing more is sent for this finger.)
  await press(page, await spotOn(page.locator(MY_LEADER)), 'safari');
  await expect(hold(page)).toBeVisible();
  await page.setViewportSize({ width: 1280, height: 600 });
  await expect(page.locator('.mat-plate')).toHaveCount(0);
  const scrolls = () =>
    page
      .locator('.log-list')
      .evaluate((e) =>
        e.dispatchEvent(new Event('touchmove', { bubbles: true, cancelable: true })),
      );
  // (Still held, as far as anyone knows.)
  expect(await scrolls()).toBe(false);
  const next = await press(page, await spotOn(page.locator(OPP_LEADER)), 'safari');
  expect(await scrolls()).toBe(true);
  await next.up();
  expect(await scrolls()).toBe(true);
});

test('a second finger before it opens: nothing opens', async ({ page }) => {
  await matGame(page, table());
  const f = await press(page, await spotOn(page.locator(MY_LEADER)));
  await f.second(await spotOn(page.locator(OPP_LEADER)));
  await page.waitForTimeout(700);
  await expect(hold(page)).toHaveCount(0);
  await f.cancel();
  await shows(page, page.locator(MY_LEADER), 'OP17-039');
});

test('the game goes on under it: a card that leaves its place closes it', async ({ page }) => {
  await matGame(page, 'scenario=late&seed=7&speed=step');
  const card = page.locator('[data-zone="hand"][data-glyph="play"]').first();
  const at = await spotOn(card);
  await page.touchscreen.tap(at.x, at.y);
  await expect(page.getByRole('menuitem', { name: /^Play/ })).toBeVisible();
  const f = await press(page, await spotOn(page.locator('.bc.selected')));
  await expect(hold(page)).toBeVisible();
  const handle = await page.locator('.bc.selected').getAttribute('data-handle');
  await page.getByRole('menuitem', { name: /^Play/ }).evaluate((b: HTMLElement) => b.click());
  await expect(page.locator(`${HAND}[data-handle="${handle}"]`)).toHaveCount(0);
  await expect(hold(page)).toHaveCount(0);
  await f.up();
  await expect(hold(page)).toHaveCount(0);
});

test('hotseat: the curtain closes it, and so does hiding the hand', async ({ page }) => {
  await openMat(page, 'scenario=defend&speed=4');
  expect(await nextDecision(page)).toBe('main');
  await page.locator(MY_LEADER).tap();
  await chooseAttack(page);
  await page.locator(OPP_LEADER).tap();
  await page.locator('#confirm-attack').tap();
  expect(await nextDecision(page)).toBe('block');
  await tap(page, page.locator('.hand-veil'));
  const mine = page.locator(HAND).first();
  const f = await press(page, await spotOn(mine));
  await expect(hold(page)).toBeVisible();
  await page.locator('#hide-hand').evaluate((b: HTMLElement) => b.click());
  await expect(page.locator('.hand-veil')).toBeVisible();
  await expect(hold(page)).toHaveCount(0);
  // Shown again, the hand does not bring it back.
  await page.locator('.hand-veil').evaluate((b: HTMLElement) => b.click());
  await expect(mine).toBeVisible();
  await expect(hold(page)).toHaveCount(0);
  await f.up();

  await openMat(page, 'scenario=lateHotseat&speed=4');
  expect(await nextDecision(page)).toBe('main');
  const g = await press(page, await spotOn(page.locator(OPP_LEADER)));
  await expect(hold(page)).toBeVisible();
  for (let i = 0; i < 3 && !(await page.locator('.curtain').count()); i++) {
    await page.getByTestId('end-turn').evaluate((b: HTMLElement) => b.click());
    await page.waitForTimeout(200);
  }
  await expect(page.locator('.curtain')).toBeVisible();
  await expect(hold(page)).toHaveCount(0);
  await page.waitForTimeout(500);
  await expect(hold(page)).toHaveCount(0);
  await g.up();
});

test('Watch: any face-up card, stopped or not', async ({ page }) => {
  await page.setViewportSize(SIDEWAYS);
  await page.addInitScript(() => window.localStorage.setItem('optcg.playmat.v1', 'on'));
  await serveArt(page);
  await page.goto(
    './watch?a=training%3Afranky-base&b=training%3Afranky-gp&ta=rookie&tb=rookie&seed=7&start=1',
  );
  await expect(page.locator('.mat-plate')).toHaveCount(1, { timeout: 30_000 });
  for (let i = 0; i < 8 && !(await page.locator(HAND).count()); i++) {
    await expect(page.locator('#next-btn')).toBeEnabled({ timeout: 30_000 });
    await page.locator('#next-btn').tap();
    await page.waitForTimeout(300);
  }
  for (const sel of [MY_LEADER, OPP_LEADER, HAND]) {
    const card = page.locator(sel).first();
    await shows(page, card, (await card.getAttribute('data-card'))!);
  }
});

test('words of 16 px or more, all in sight, with the longest card text on every size', async ({
  page,
}) => {
  const s = structuredClone(SCENARIOS['late']!);
  s.p1.hand = ['OP05-096', 'OP17-045'];
  s.p1.leader = 'OP12-081';
  for (const size of [
    SIDEWAYS,
    UPRIGHT,
    { width: 1133, height: 744 },
    { width: 1024, height: 768 },
    { width: 834, height: 1112 },
  ]) {
    await matGame(page, `${json(s)}&seed=7&speed=step`, size);
    for (const sel of [`${HAND}[data-card="OP05-096"]`, MY_LEADER]) {
      const f = await press(page, await spotOn(page.locator(sel)));
      await expect(hold(page)).toBeVisible();
      const wrong = await hold(page).evaluate((panel) => {
        const p = panel.getBoundingClientRect();
        const out: string[] = [];
        const walk = document.createTreeWalker(panel, NodeFilter.SHOW_TEXT);
        for (let n = walk.nextNode(); n; n = walk.nextNode()) {
          const e = n.parentElement!;
          if (!n.textContent!.trim() || e.closest('.face')) continue;
          const at = document.createRange();
          at.selectNodeContents(n);
          const r = at.getBoundingClientRect();
          const what = n.textContent!.slice(0, 20);
          if (parseFloat(getComputedStyle(e).fontSize) < 16) out.push(`small: ${what}`);
          if (r.bottom > p.bottom - 4 || r.right > p.right - 4) out.push(`cut: ${what}`);
        }
        if (p.top < 0 || p.left < 0 || p.right > innerWidth || p.bottom > innerHeight)
          out.push('off the window');
        return out;
      });
      expect(wrong, `${sel} at ${size.width}`).toEqual([]);
      await f.up();
      await expect(hold(page)).toHaveCount(0);
    }
  }
});

test('no menu, no selection and no magnifier of the browser’s own from a held card', async ({
  page,
}) => {
  await matGame(page, table());
  const pile = page.locator('.board .z.trash').nth(1);
  await pile.tap();
  const row = page.locator('.trash-list li').first();
  for (const l of [page.locator(MY_LEADER), pile, row, row.locator('button')]) {
    const css = await l.evaluate((e) => {
      const s = getComputedStyle(e);
      return [s.userSelect || s.webkitUserSelect, s.getPropertyValue('-webkit-touch-callout')];
    });
    expect(css[0]).toBe('none');
    // (Only Safari knows it.)
    expect(['none', '']).toContain(css[1]);
  }
  const f = await press(page, await spotOn(row));
  await expect(hold(page)).toBeVisible();
  expect(
    await row.evaluate((e) =>
      ['contextmenu', 'selectstart'].map((t) =>
        e.dispatchEvent(new Event(t, { bubbles: true, cancelable: true })),
      ),
    ),
  ).toEqual([false, false]);
  await f.up();
  await expect(hold(page)).toHaveCount(0);
  // A right click later is the browser's again.
  await page.waitForTimeout(600);
  expect(
    await row.evaluate((e) =>
      e.dispatchEvent(new Event('contextmenu', { bubbles: true, cancelable: true })),
    ),
  ).toBe(true);
});

test('with reduced motion it is there at once', async ({ page }) => {
  await matGame(page, table());
  const f = await press(page, await spotOn(page.locator(MY_LEADER)));
  await expect(hold(page)).not.toHaveCSS('animation-name', 'none');
  await f.up();
  await page.emulateMedia({ reducedMotion: 'reduce' });
  const g = await press(page, await spotOn(page.locator(MY_LEADER)));
  await expect(hold(page)).toHaveCSS('animation-name', 'none');
  await g.up();
});

for (const [what, on] of [
  ['the mode off', false],
  ['the mat not loaded', true],
] as const)
  test(`with ${what}, a long press keeps the preview open, as before`, async ({ page }) => {
    if (on) await page.route(/\/assets\/MatPlate-[^/]*\.js/, (r) => r.abort());
    await page.addInitScript(
      (v) => window.localStorage.setItem('optcg.playmat.v1', v),
      on ? 'on' : 'off',
    );
    await page.setViewportSize(SIDEWAYS);
    await startGame(page, 'scenario=late&seed=7&speed=step');
    const f = await press(page, await spotOn(page.locator(MY_LEADER)));
    const kept = page.getByRole('dialog', { name: /^Card details: / });
    await expect(kept).toBeVisible();
    await expect(hold(page)).toHaveCount(0);
    await f.up();
    await page.waitForTimeout(100);
    await expect(kept).toBeVisible();
    await expect(page.locator('.actionbar')).toHaveCount(0);
  });

test('the keyboard’s I still opens the kept dialog, and a hold leaves it alone', async ({
  page,
}) => {
  await matGame(page, table());
  await page.locator(OPP_LEADER).focus();
  await page.keyboard.press('i');
  const kept = page.getByRole('dialog', { name: 'Card details: Kaido' });
  await expect(kept).toBeVisible();
  const f = await press(page, await spotOn(page.locator(MY_LEADER)));
  await expect(hold(page).locator('.dock-name')).toHaveText('Rocks.D.Xebec');
  const ids = await page.locator('[id]').evaluateAll((els) => els.map((e) => e.id));
  expect(ids.length).toBe(new Set(ids).size);
  await f.up();
  await expect(hold(page)).toHaveCount(0);
  await expect(kept).toBeVisible();
});

for (const [name, size] of BOTH)
  test(`${name}, by mouse and keys: a preview covers neither its card nor the prompt`, async ({
    page,
  }) => {
    await matGame(page, table(), size);
    const dock = page.locator('.dock');
    const prompt = page.locator('#decision.floating');
    const clear = async (card: Locator, what: string) => {
      await expect(dock, what).toBeVisible();
      await expect
        .poll(async () => {
          const d = await box(dock);
          return [
            inside(d, { x: 0, y: 0, ...size }),
            hit(d, await box(card)),
            (await prompt.count()) > 0 && hit(d, await box(prompt)),
          ];
        }, what)
        .toEqual([true, false, false]);
    };
    const cards = [
      OPP_LEADER,
      '[data-zone="opp-chars"].bc.rested',
      '[data-zone="my-chars"].bc:not(.rested)',
      `${HAND}[data-card="OP17-055"]`,
    ];
    const all = async (what: string) => {
      for (const sel of cards) {
        const card = page.locator(sel);
        const at = await spotOn(card);
        await page.mouse.move(at.x, at.y, { steps: 3 });
        await clear(card, `${what}: hover ${sel}`);
        await page.mouse.move(size.width / 2, 2, { steps: 3 });
        await expect(dock).toHaveCount(0);
        await card.focus();
        await page.keyboard.press('i');
        await expect(page.locator('.dock.pinned')).toBeVisible();
        await clear(card, `${what}: kept ${sel}`);
        await page.locator('.dock-close').click();
        await expect(dock).toHaveCount(0);
      }
    };
    await all('no prompt');
    await page.locator(MY_LEADER).click();
    await chooseAttack(page);
    await page.locator('[data-zone="opp-chars"].bc.rested').click();
    await expect(prompt).toBeVisible();
    await all('attack prompt');
  });

for (const [name, size] of BOTH) {
  const dock = (page: Page) => page.locator('.dock.pinned');
  const keep = async (page: Page, card: Locator) => {
    await card.focus();
    await page.keyboard.press('i');
    await expect(dock(page)).toBeVisible();
  };
  /** The attack's prompt, and a card whose preview would be where the prompt is. */
  const asked = async (page: Page) => {
    await page.locator(MY_LEADER).click();
    await chooseAttack(page);
    await page.locator('[data-zone="opp-chars"].bc.rested').click();
    const prompt = page.locator('#decision.floating');
    await expect(prompt).toBeVisible();
    await settledBox(prompt);
    return prompt;
  };

  test(`${name}: a kept preview goes back to its place when the prompt leaves`, async ({
    page,
  }) => {
    await matGame(page, table(), size);
    const card = page.locator(name === 'sideways' ? MY_LEADER : OPP_LEADER);
    await keep(page, card);
    const usual = await box(dock(page));
    await page.locator('.dock-close').click();
    const prompt = await asked(page);
    await keep(page, card);
    // (Else this shows nothing: the prompt is where the preview was.)
    expect(hit(usual, await box(prompt))).toBe(true);
    await expect.poll(async () => hit(await box(dock(page)), await box(prompt))).toBe(false);
    // (Nothing under a pointer: its hover would draw the page once more.)
    await page.waitForTimeout(700);
    await prompt
      .getByRole('button', { name: /^(Cancel|Back)/ })
      .evaluate((b: HTMLElement) => b.click());
    await expect(prompt).toHaveCount(0);
    await expect.poll(async () => (await box(dock(page))).x).toBe(usual.x);
    expect((await box(dock(page))).y).toBe(usual.y);
  });

  // (Sideways the prompt is right of the previews, so nothing it grows into is one of them.)
  if (name === 'upright')
    test(`${name}: a kept preview makes room for a prompt that grows where it is`, async ({
      page,
    }) => {
      await matGame(page, table(), size);
      const prompt = await asked(page);
      // (Nothing under the pointer, whose hover would draw the page once more.)
      await page.mouse.move(2, 2);
      await keep(page, page.locator(OPP_LEADER));
      // (The prompt follows its card for a moment after anything changes.)
      await page.waitForTimeout(700);
      const at = await box(prompt);
      const d = await box(dock(page));
      // Into the preview.
      await prompt.evaluate((e, w) => (e.style.width = `${w}px`), d.x + 40 - at.x);
      const now = await box(prompt);
      expect([now.x, now.y]).toEqual([at.x, at.y]);
      expect(hit(now, d)).toBe(true);
      // (The prompt may then move itself: it is where they end that counts.)
      await page.waitForTimeout(1000);
      expect(hit(await box(dock(page)), await box(prompt))).toBe(false);
    });
}

for (const [name, size] of BOTH)
  test(`${name}: a preview kept from before the result makes room for it`, async ({ page }) => {
    await matGame(page, table(), size);
    const kept = page.locator('.dock.pinned');
    const result = page.locator('#decision.floating[data-kind="over"]');
    await page.locator(MY_LEADER).focus();
    await page.keyboard.press('i');
    await expect(kept).toBeVisible();
    await page.locator('.mat-menu').click();
    await page.getByRole('menuitem', { name: 'Concede…' }).click();
    await page
      .getByRole('dialog', { name: 'Concede this game?' })
      .getByRole('button', { name: /^Concede/ })
      .click();
    await expect(result).toBeVisible();
    await expect(kept).toBeVisible();
    await expect.poll(async () => hit(await box(kept), await box(result))).toBe(false);
  });

test.describe('an Apple Pencil', () => {
  test.skip(HOW === 'safari', 'a pen needs the browser’s own input');
  /** What each press said it was: a pen that came through as something else would prove nothing. */
  const pressed = (page: Page) =>
    page.evaluate(() => {
      const seen: string[] = [];
      Object.assign(window, { seen });
      window.addEventListener('pointerdown', (e) => seen.push(e.pointerType), true);
    });
  const kinds = (page: Page) =>
    page.evaluate(() => (window as unknown as { seen: string[] }).seen.join());

  test('held on a card shows it, and the lift does nothing else', async ({ page }) => {
    await matGame(page, table());
    await pressed(page);
    for (const [sel, id] of [
      [MY_LEADER, 'OP17-039'],
      [`${HAND}[data-card="OP17-055"]`, 'OP17-055'],
    ] as const) {
      const before = await state(page);
      const pen = await penPress(page, await spotOn(page.locator(sel)));
      // (The passing preview, which opens sooner, stays out of its way.)
      await expect(hold(page)).toBeVisible();
      expect(await page.locator('.dock:not(.mat-hold *)').count()).toBe(0);
      await expect(hold(page).locator('.dock-info')).toContainText(`${id} ·`);
      await pen.up();
      await expect(hold(page)).toHaveCount(0);
      await page.waitForTimeout(600);
      expect(await state(page)).toEqual(before);
    }
    expect(await kinds(page)).toBe('pen,pen');
    // A tap with it still selects, right after a hold.
    const tapped = await penPress(page, await spotOn(page.locator(MY_LEADER)));
    await tapped.up();
    await expect(page.getByRole('menuitem', { name: /^Attack/ })).toBeVisible();
  });

  test('moved, it drags as soon as it is past its own distance, and holds nothing', async ({
    page,
  }) => {
    await matGame(page, LATE_HAND);
    const at = await spotOn(page.locator(`${HAND}[data-glyph="play"]`).first());
    const pen = await penPress(page, at);
    // A pen drags after 6 px, a finger after 8.
    await pen.move({ x: at.x, y: at.y - 7 }, 7);
    await expect(page.locator('.drag-ghost')).toHaveCount(1);
    await page.waitForTimeout(700);
    await expect(hold(page)).toHaveCount(0);
    await pen.up();
  });

  test('the side of the hand landing while the pen holds a card selects and opens nothing', async ({
    page,
  }) => {
    await matGame(page, table());
    const before = await state(page);
    const pen = await penPress(page, await spotOn(page.locator(MY_LEADER)));
    await expect(hold(page)).toBeVisible();
    const palm = await press(page, { x: SIDEWAYS.width / 2, y: SIDEWAYS.height / 2 }, 'real');
    await palm.up();
    await pen.up();
    await expect(hold(page)).toHaveCount(0);
    await page.waitForTimeout(600);
    expect((await state(page)).selected).toBe(before.selected);
    expect((await state(page)).bars).toBe(before.bars);
  });

  test('over a card without touching it, and a mouse held on one, hold nothing', async ({
    page,
  }) => {
    await matGame(page, table());
    await pressed(page);
    const at = await spotOn(page.locator(MY_LEADER));
    await penHover(page, at);
    await page.waitForTimeout(900);
    await expect(hold(page)).toHaveCount(0);
    expect(await kinds(page)).toBe('');
    const mouse = await penPress(page, at, 'mouse');
    await page.waitForTimeout(900);
    await expect(hold(page)).toHaveCount(0);
    expect(await kinds(page)).toBe('mouse');
    await mouse.up();
    // (As always with a mouse: its click selects the card.)
    await expect(page.getByRole('menuitem', { name: /^Attack/ })).toBeVisible();
  });
});
