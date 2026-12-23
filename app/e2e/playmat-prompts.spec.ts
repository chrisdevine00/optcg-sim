/**
 * Playmat mode, played by touch alone: every decision, note and result is on the mat, where a finger
 * can answer it, clear of the cards it is about and of End turn (src/play/mat/place.ts).
 */
import { expect, test, type Locator, type Page } from '@playwright/test';
import { chooseAttack, nextDecision, startGame } from './game-support.ts';
import { SCENARIOS } from '../src/play/setup/scenarios.ts';
import { settledBox } from './support/drag.ts';
import { BOTH, box, hit, inside, matGame, openMat, SIDEWAYS } from './support/mat.ts';

const json = (s: unknown) =>
  `scenario=json:${Buffer.from(JSON.stringify(s)).toString('base64url')}`;
const LATE = 'scenario=late&seed=7';
const FILLER = 'ST05-007';
const many = (id: string, n: number) => Array.from({ length: n }, () => id);

/** Saul searches the top cards of the deck for an {Elbaph} card. */
const search = (card: string, top: string[]) =>
  json({
    mode: 'ai',
    seed: 9,
    turn: 3,
    activePlayer: 'p1',
    firstPlayer: 'p1',
    p1: {
      leader: 'OP17-058',
      life: many(FILLER, 3),
      hand: [card, FILLER, 'OP17-094', FILLER],
      costArea: { active: 6, rested: 2 },
      deck: [...top, ...many(FILLER, 10)],
    },
    p2: { leader: 'ST04-001', life: many(FILLER, 2), hand: [], deck: many('OP01-012', 10) },
  });
const SEARCH = search('OP17-089', [FILLER, 'OP17-094', FILLER]);
/** Pirates Docking Six plays a Character from the trash. */
const TRASH = json({
  mode: 'ai',
  seed: 9,
  turn: 3,
  activePlayer: 'p1',
  firstPlayer: 'p1',
  p1: {
    leader: 'OP17-058',
    life: many(FILLER, 3),
    hand: ['OP15-088', FILLER],
    trash: ['OP04-007', 'OP04-007', 'OP15-089', 'OP17-094'],
    costArea: { active: 6, rested: 0 },
    deck: many(FILLER, 13),
  },
  p2: { leader: 'ST04-001', life: many(FILLER, 2), hand: [], deck: many('OP01-012', 10) },
});
/** Linlin's opponent chooses one of two effects. */
const MODES = json({
  mode: 'hotseat',
  seed: 9,
  turn: 3,
  activePlayer: 'p1',
  firstPlayer: 'p1',
  p1: {
    leader: 'OP17-039',
    life: many(FILLER, 3),
    hand: ['OP17-049'],
    costArea: { active: 5, rested: 0 },
    deck: many(FILLER, 13),
  },
  p2: {
    leader: 'OP17-058',
    life: many(FILLER, 2),
    hand: [FILLER, 'OP01-010', 'OP01-012'],
    deck: many(FILLER, 10),
  },
});

const prompt = (page: Page) => page.locator('#decision.floating');
const plate = (page: Page) => page.locator('.mat-plate');
const MY_LEADER = '[data-zone="my-row"].bc-leader';
const OPP_LEADER = '[data-zone="opp-row"].bc-leader';

test.describe.configure({ mode: 'parallel' });
test.use({ hasTouch: true });
test.beforeEach(({ page: _page }, info) => {
  test.skip(info.project.name !== '720p', 'sets its own sizes: one run is enough');
});

/** A finger on the part of it that is on the screen (the hand peeks sideways). */
async function touch(l: Locator) {
  const b = await box(l);
  await l.tap({ position: { x: b.width / 2, y: 14 } });
}

/** Its buttons that are too small for a finger, or not all in sight. */
const cut = (p: Locator) =>
  p.evaluate((panel) => {
    const body = panel.querySelector('.dec-body')!;
    const scrolls = body.scrollHeight > body.clientHeight + 1;
    return [...panel.querySelectorAll('button')]
      .filter((b) => {
        // (Left for the keyboard and screen readers: the lit cards are these choices.)
        if (b.closest('.sr-only') || getComputedStyle(b).clipPath !== 'none') return false;
        const r = b.getBoundingClientRect();
        if (!r.width) return false;
        if (r.height < 43.5) return true;
        if (scrolls && body.contains(b)) return false;
        return [
          [r.x + r.width / 2, r.y + r.height / 2],
          [r.x + r.width / 2, r.y + 2],
          [r.x + r.width / 2, r.bottom - 2],
          [r.x + 12, r.y + r.height / 2],
          [r.right - 12, r.y + r.height / 2],
        ].some(([x, y]) => !b.contains(document.elementFromPoint(x!, y!)));
      })
      .map((b) => b.textContent);
  });

/** The panel is all on the board, there once, clear of the plate's buttons and the cards' own bars. */
async function onMat(page: Page, cards: Locator[] = []) {
  const p = prompt(page);
  await expect(p).toBeVisible();
  await expect(page.locator('#decision')).toHaveCount(1);
  // (It settles as its content does.)
  await expect
    .poll(async () => {
      const b = await box(p);
      const wrong: string[] = [];
      if (!inside(b, await box(page.locator('.board')))) wrong.push('not all on the board');
      const clear = [
        ...(await page
          .locator('.mat-btn, .mat-last-row, .actionbar, .mat-menu, .spread-back, .hand-out')
          .all()),
        ...cards,
      ];
      for (const c of clear)
        if (!(await p.getAttribute('class'))!.includes('sheet') || c === cards[0])
          if (hit(b, await box(c))) wrong.push(`over ${(await c.getAttribute('class')) ?? ''}`);
      return wrong;
    })
    .toEqual([]);
  // Each of its buttons is a finger's size and all in sight; only a list that scrolls may cut its own.
  await expect.poll(() => cut(p)).toEqual([]);
  // No prompt is waiting next to a live End turn.
  await expect(
    page.locator('[data-testid="end-turn"]:not([aria-disabled="true"], :disabled)'),
  ).toHaveCount(0);
  // The hidden copy has none of the answers.
  await expect(page.locator('.mat-rail .rail-rest')).toHaveCount(1);
  await expect(page.locator('.mat-rail .rail-rest button, .mat-rail #decision')).toHaveCount(0);
  // Nor has a bar on a card. (An Event [Counter] has its own: the panel does not start it.)
  await expect(page.locator('.actionbar:not(.event)')).toHaveCount(0);
  const ids = await page.locator('[id]').evaluateAll((els) => els.map((e) => e.id));
  expect(ids.length).toBe(new Set(ids).size);
}

async function centred(page: Page) {
  const p = await box(prompt(page));
  const w = page.viewportSize()!.width;
  expect(Math.abs(p.x + p.width / 2 - w / 2)).toBeLessThan(20);
}

async function sheet(page: Page, size: { width: number; height: number }) {
  const p = prompt(page);
  await expect(p).toHaveClass(/sheet/);
  const b = await box(p);
  const e = await box(page.locator('.mat-end'));
  expect(b.y).toBeGreaterThanOrEqual(e.y + e.height);
  expect(b.y + b.height).toBeCloseTo(size.height, 0);
}

for (const [name, size] of BOTH) {
  test(`${name}: the first choices of a game, and a redrawn hand`, async ({ page }) => {
    await openMat(page, 'p1=training%3Afranky-base&p2=OP17-039-rocks%231&seed=7', size);
    if ((await nextDecision(page)) === 'chooseFirst') {
      await onMat(page);
      await page.locator('#first-btn').tap();
    }
    expect(await nextDecision(page)).toBe('mulligan');
    const hand = page.locator('.zone.spread.opening [data-handle]');
    await expect(hand).toHaveCount(5);
    const window = { x: 0, y: 0, ...size };
    for (const c of await hand.all()) expect(inside(await box(c), window)).toBe(true);
    // With the hand put away the question is a prompt; the button brings the hand back.
    await page.getByRole('button', { name: 'See the board' }).tap();
    await onMat(page);
    await expect(prompt(page).locator('#keep-btn')).toBeVisible();
    await page.getByRole('button', { name: 'Show my hand' }).tap();
    await page.locator('#redraw-btn').tap();
    expect(await nextDecision(page)).toBe('newHand');
    await expect(hand).toHaveCount(5);
    await page.locator('#play-hand-btn').tap();
    await expect(page.locator('.zone.spread')).toHaveCount(0);
  });

  test(`${name}, hotseat: attack, defense with Counters, then the Life card`, async ({ page }) => {
    await openMat(page, 'scenario=defend&speed=4', size);
    expect(await nextDecision(page)).toBe('main');
    const mine = page.locator(MY_LEADER);
    const theirs = page.locator(OPP_LEADER);
    await mine.tap();
    await chooseAttack(page);
    // Aiming: what the next tap is for and the way out are on the plate.
    await expect(page.getByTestId('end-turn')).toHaveCount(0);
    await expect(plate(page).locator('#cancel-btn')).toBeEnabled();
    await expect(prompt(page)).toHaveCount(0);
    await expect(page.locator('button:visible', { hasText: 'Cancel' })).toHaveCount(1);
    await expect(page.getByTestId('mat-last')).toContainText('Tap a lit card to attack it');
    await theirs.tap();
    await onMat(page, [mine, theirs]);
    // The keys are for screen readers only: nobody presses them here.
    await expect(page.locator('#confirm-spoken')).toContainText('Enter to attack');
    await expect(
      prompt(page).locator('p:not(.sr-only)', { hasText: 'Enter attacks' }),
    ).toBeHidden();
    await page.locator('#confirm-attack').tap();
    expect(await nextDecision(page)).toBe('block');
    // Now the other player looks at the board: the attacked Leader is theirs.
    const veil = page.locator('.hand-veil');
    await onMat(page, [mine, theirs, veil]);
    await touch(veil);
    const counter = page.locator('[data-zone="hand"][data-glyph="play"]').first();
    await touch(counter);
    await expect(page.getByTestId('battle-result')).toBeVisible();
    await onMat(page, [mine, theirs, counter]);
    // It is beside the attacked card, not in a corner, and stays there as the tapped card, which the
    // finger has left, slides back down through it (half a second later).
    await page.waitForTimeout(1200);
    const p = await box(prompt(page));
    const l = await box(mine);
    const gap = Math.hypot(
      Math.max(l.x - p.x - p.width, p.x - l.x - l.width, 0),
      Math.max(l.y - p.y - p.height, p.y - l.y - l.height, 0),
    );
    expect(gap).toBeLessThan(l.width);
    await page.locator('#take-hit').tap();
    expect(await nextDecision(page)).toBe('trigger');
    // Hidden again: the veil that shows it is clear of the prompt.
    await onMat(page, [veil]);
    await touch(veil);
    await expect(page.getByTestId('life-card')).toBeVisible();
    await onMat(page);
    await sheet(page, size);
    await page.locator('#trigger-hand').tap();
    await expect(prompt(page)).toHaveCount(0);
  });

  test(`${name}: a tap shows the hidden hand in Safari, which calls its click a mouse’s`, async ({
    page,
  }) => {
    await page.addInitScript(() => {
      const type = Object.getOwnPropertyDescriptor(PointerEvent.prototype, 'pointerType')!;
      Object.defineProperty(PointerEvent.prototype, 'pointerType', {
        get(this: PointerEvent) {
          return this.type === 'click' ? 'mouse' : (type.get!.call(this) as string);
        },
      });
    });
    await openMat(page, 'scenario=defend&speed=4', size);
    expect(await nextDecision(page)).toBe('main');
    await page.locator(MY_LEADER).tap();
    await chooseAttack(page);
    await page.locator(OPP_LEADER).tap();
    await page.locator('#confirm-attack').tap();
    expect(await nextDecision(page)).toBe('block');
    const veil = page.locator('.hand-veil');
    // By finger nothing speaks of a key.
    await expect(veil.locator('.by-key')).toBeHidden();
    await touch(veil);
    await expect(veil).toHaveCount(0);
    await expect(page.locator('[data-zone="hand"][data-glyph="play"]')).not.toHaveCount(0);
  });

  for (const [what, query, id, take, off] of [
    ['search', SEARCH, 'OP17-089', 'OP17-094', 2],
    ['trash', TRASH, 'OP15-088', 'OP04-007', 0],
  ] as const)
    test(`${name}: a ${what} choice is one sheet of cards`, async ({ page }) => {
      await matGame(page, `${query}&speed=4`, size);
      await page.locator(`[data-zone="hand"][data-card="${id}"]`).tap();
      await page.getByRole('menuitem', { name: /^Play/ }).tap();
      if ((await nextDecision(page)) === 'optional') {
        await onMat(page);
        await page.locator('#use-btn').tap();
      }
      await expect(page.locator('#decision')).toHaveAttribute('data-kind', 'choose');
      await onMat(page);
      await sheet(page, size);
      const cards = prompt(page).locator('.bc');
      await expect(cards.first()).toBeVisible();
      // They do not land as on the board: larger for a moment, they made the sheet scroll.
      for (const c of await cards.all()) await expect(c).toHaveCSS('animation-name', 'none');
      // Once: not also spread over the board, nor as a list of names.
      await expect(page.locator('.zone.spread')).toHaveCount(0);
      await expect(prompt(page).locator('.opts')).toHaveCount(0);
      await expect(prompt(page).locator('.bc.off')).toHaveCount(off);
      // "Can't be chosen" is under its card, whole and over none, and the sheet still fits.
      const labels = await prompt(page).locator('.spread-off').all();
      expect(labels).toHaveLength(off);
      for (const l of labels) {
        const b = await box(l);
        const own = await box(l.locator('xpath=..').locator('.bc'));
        expect(b.y).toBeGreaterThanOrEqual(own.y + own.height);
        expect(b.y - own.y - own.height).toBeLessThan(8);
        for (const c of await cards.all()) expect(hit(b, await box(c))).toBe(false);
        for (const o of labels) if (o !== l) expect(hit(b, await box(o))).toBe(false);
      }
      expect(
        await prompt(page)
          .locator('.dec-body')
          .evaluate((e) => e.scrollHeight - e.clientHeight),
      ).toBeLessThanOrEqual(1);
      // Put away and brought back.
      await prompt(page).getByRole('button', { name: 'See the board' }).tap();
      await expect(prompt(page)).toHaveCount(0);
      const back = page.locator('.spread-back');
      expect(hit(await box(back), await box(page.locator('.mat-end')))).toBe(false);
      await back.tap();
      await prompt(page).locator(`.bc[data-card="${take}"]`).first().tap();
      await expect(prompt(page).locator('.count-line')).toContainText('1 of');
      await page.locator('#choose-done').tap();
      // (An order for the rest of the cards may follow, in the same sheet.)
      for (let i = 0; i < 6 && (await nextDecision(page)) !== 'main'; i++) {
        await onMat(page);
        const next = prompt(page).locator('.bc').first();
        if ((await page.locator('#decision').getAttribute('data-kind')) === 'order')
          await next.tap();
        else await prompt(page).locator('.dec-foot .btn.primary').tap();
        await page.waitForTimeout(150);
      }
      await expect(prompt(page)).toHaveCount(0);
      await expect(page.getByTestId('end-turn')).toBeEnabled();
    });

  test(`${name}, hotseat: a choice between effects is in the middle`, async ({ page }) => {
    await openMat(page, `${MODES}&speed=4`, size);
    await nextDecision(page);
    await page.locator('[data-zone="hand"][data-card="OP17-049"]').tap();
    await page.getByRole('menuitem', { name: /^Play/ }).tap();
    expect(await nextDecision(page)).toBe('choose');
    await expect(prompt(page).locator('.opts button')).toHaveCount(2);
    await onMat(page);
    await prompt(page).locator('.opts button').last().tap();
    // Cards of the hand: the prompt leaves every one of them to be tapped.
    await expect(prompt(page).locator('#choose-done')).toBeVisible();
    const hand = page.locator('[data-zone="hand"].bc');
    await onMat(page, await hand.all());
    const lit = page.locator('[data-zone="hand"].bc.legal');
    await touch(lit.nth(0));
    await touch(lit.nth(1));
    await page.locator('#choose-done').tap();
    await expect(page.locator('#choose-done')).toHaveCount(0);
  });

  test(`${name}: an effect of your own card asks once, beside it`, async ({ page }) => {
    await matGame(page, 'scenario=kaido&speed=4', size);
    const kaido = page.locator(MY_LEADER);
    await kaido.tap();
    await chooseAttack(page);
    await page.locator(OPP_LEADER).tap();
    await page.locator('#confirm-attack').tap();
    expect(await nextDecision(page)).toBe('optional');
    await onMat(page, [kaido]);
    await page.locator('#use-btn').tap();
    expect(await nextDecision(page)).toBe('choose');
    const target = page.locator('[data-card="OP01-107"][data-glyph="target"]');
    await onMat(page, [kaido, target]);
    await expect(prompt(page)).toContainText('0 of up to 1');
    await target.tap();
    await expect(prompt(page)).toContainText('1 of up to 1');
    await page.locator('#choose-done').tap();
    await expect(page.locator('#choose-done')).toHaveCount(0);
  });

  test(`${name}: choosing what to trash for a sixth Character leaves them to be tapped`, async ({
    page,
  }) => {
    await matGame(page, 'scenario=full&speed=4', size);
    await page.locator('[data-zone="hand"][data-glyph="play"]').first().tap();
    await page.getByRole('menuitem', { name: /^Play/ }).tap();
    expect(await nextDecision(page)).toBe('choose');
    const own = page.locator('[data-zone="my-chars"].bc');
    await onMat(page, await own.all());
    await own.first().tap();
    await page.locator('#choose-done').tap();
    await expect(page.getByTestId('end-turn')).toBeEnabled();
  });

  test(`${name}: DON!! by hand from the plate, a rewind note, and Forward`, async ({ page }) => {
    await matGame(page, 'scenario=full&speed=4', size);
    const leader = page.locator(MY_LEADER);
    // Off, Rewind says why.
    const rewind = page.locator('#rewind-btn');
    await expect(rewind).toBeDisabled();
    await expect(rewind).toHaveAccessibleDescription(/Nothing to rewind yet/);
    await page.locator('.costarea .rowbtn.legal').tap();
    const done = plate(page).locator('#don-done');
    await expect(done).toBeVisible();
    await expect(page.getByTestId('end-turn')).toHaveCount(0);
    await expect(page.getByTestId('mat-last')).toContainText('1 DON!!');
    await leader.tap();
    await leader.tap();
    await expect(leader).toHaveAccessibleName(/7000 power/);
    await done.tap();
    // A second tap there does not end the turn.
    const end = page.getByTestId('end-turn');
    await expect(end).toBeDisabled();
    await expect(end).toBeEnabled();
    await expect(page.locator('.mid-turn')).toContainText('Your turn');
    await expect(rewind).toBeEnabled();
    await rewind.tap();
    await expect(leader).toHaveAccessibleName(/5000 power/);
    const toast = page.locator('.toast-note');
    await expect(toast).toContainText('Back to');
    await expect(page.locator('.rail .toast')).toHaveCount(0);
    await expect
      .poll(async () => {
        const t = await box(toast);
        const mid = await box(page.locator('.zone.midline'));
        return Math.abs(t.y + t.height / 2 - (mid.y + mid.height / 2));
      })
      .toBeLessThanOrEqual(120);
    for (const c of await page.locator('.mat-btn, .mat-last-row').all())
      expect(hit(await box(toast), await box(c))).toBe(false);
    await toast.getByRole('button', { name: /Forward/ }).tap();
    await expect(leader).toHaveAccessibleName(/7000 power/);
  });

  test(`${name}: at Step pace the opponent’s turn is played from the plate`, async ({ page }) => {
    await matGame(page, `${LATE}&speed=step`, size);
    await page.getByTestId('end-turn').tap();
    const next = plate(page).locator('#next-btn');
    const waits = plate(page).locator('#next-btn:not([aria-disabled="true"])');
    // (An attack may ask you first: declined, or taken.)
    await expect(async () => {
      const no = prompt(page).locator('#skip-btn, #take-hit, #trigger-hand');
      if (await no.count()) {
        await onMat(page);
        await no.first().tap();
      }
      await expect(waits).toBeVisible({ timeout: 500 });
      // (Between two questions of one attack it is there for a moment.)
      await page.waitForTimeout(800);
      expect(await waits.count()).toBe(1);
    }).toPass({ timeout: 60_000 });
    await expect(page.getByTestId('end-turn')).toHaveCount(0);
    const skip = plate(page).getByRole('button', { name: 'Skip to my decision' });
    await expect(skip).toBeEnabled();
    expect((await box(skip)).height).toBeGreaterThanOrEqual(44);
    const lines = page.locator('.log-row');
    const before = await lines.count();
    await next.tap();
    await expect.poll(() => lines.count()).toBeGreaterThan(before);
    await expect(next.or(prompt(page)).or(page.getByTestId('end-turn'))).toHaveCount(1);
    if (await skip.isVisible()) await skip.tap();
    expect(['main', 'block', 'counter', 'optional', 'choose', 'trigger']).toContain(
      await nextDecision(page, 60_000),
    );
    await expect(plate(page).locator('#next-btn, #skip-btn')).toHaveCount(0);
  });

  test(`${name}: steps by hand float with their buttons`, async ({ page }) => {
    await matGame(page, `${LATE}&speed=4`, size, {
      'optcg.handson.v1': JSON.stringify({
        on: true,
        groups: { turnStart: true, pay: true, battle: true, cleanup: true, effects: true },
      }),
    });
    await page.locator('[data-zone="hand"][data-glyph="play"]').first().tap();
    await page.getByRole('menuitem', { name: /Play/ }).tap();
    const bar = page.locator('#chores');
    await expect(bar).toBeVisible();
    await expect(page.getByTestId('end-turn')).toBeDisabled();
    const cost = page.locator('[data-zid="costArea"]');
    await expect.poll(async () => hit(await box(bar), await box(cost))).toBe(false);
    for (const c of await page.locator('.mat-btn, .mat-last-row').all())
      expect(hit(await box(bar), await box(c))).toBe(false);
    expect(inside(await box(bar), { x: 0, y: 0, ...size })).toBe(true);
    const buttons = await bar.locator('button:visible').all();
    expect(buttons.length).toBeGreaterThan(0);
    for (const b of buttons) expect((await box(b)).height).toBeGreaterThanOrEqual(44);
    await page.locator('#chore-all').tap();
    await expect(bar).toHaveCount(0);
  });

  test(`${name}: conceding ends at the result, with every way on`, async ({ page }) => {
    await matGame(page, `${LATE}&speed=4`, size);
    await page.locator('.mat-menu').tap();
    await page.getByRole('menuitem', { name: 'Concede…' }).tap();
    await page
      .getByRole('dialog', { name: 'Concede this game?' })
      .getByRole('button', { name: /^Concede/ })
      .tap();
    await expect(page.locator('#decision')).toHaveAttribute('data-kind', 'over');
    // The panel says it: no big words behind it, or over your cards.
    await expect(page.locator('.fx-loss')).toHaveCount(1);
    await expect(page.locator('.fx-loss')).toHaveCSS('display', 'none');
    await onMat(page);
    await centred(page);
    // What is opened after the game is over the result.
    const z = (l: Locator) => l.evaluate((e) => Number(getComputedStyle(e).zIndex));
    const under = await z(prompt(page));
    await page.locator('[data-zone="hand"].bc').first().focus();
    await page.keyboard.press('i');
    const card = page.getByRole('dialog', { name: /^Card details/ });
    expect(await z(card)).toBeGreaterThan(under);
    await card.getByRole('button', { name: /^Close/ }).tap();
    await page.locator('[data-zid="trash"]').tap();
    const trash = page.locator('.trash-viewer');
    expect(await z(trash)).toBeGreaterThan(under);
    await trash.getByRole('button', { name: /Close/ }).first().tap();
    for (const id of ['#rematch-btn', '#newgame-btn', '#home-btn']) {
      const b = await box(page.locator(id));
      expect(
        await page.evaluate(
          ([x, y, i]) =>
            !!document.elementFromPoint(x as number, y as number)?.closest(i as string),
          [b.x + b.width / 2, b.y + b.height / 2, id] as const,
        ),
        id,
      ).toBe(true);
    }
    await page.locator('#home-btn').tap();
    await expect(page.locator('.board')).toHaveCount(0);
  });
}

test('a won game: the result is over the confetti, and Rematch deals again', async ({ page }) => {
  await matGame(page, 'scenario=lethal&speed=4');
  await page.locator(MY_LEADER).tap();
  await chooseAttack(page);
  await page.locator(OPP_LEADER).tap();
  await page.locator('#confirm-attack').tap();
  expect(await nextDecision(page)).toBe('over');
  await onMat(page);
  await expect(prompt(page)).toContainText(/You win/i);
  const z = (sel: string) => page.locator(sel).evaluate((e) => Number(getComputedStyle(e).zIndex));
  expect(await z('#decision')).toBeGreaterThan(await z('.fx-layer'));
  await expect(page.locator('.fx-win')).toHaveCSS('display', 'none');
  await centred(page);
  await page.locator('#rematch-btn').tap();
  await expect(page.locator('#decision')).not.toHaveAttribute('data-kind', 'over');
});

test('hotseat: the result names the winner on the mat', async ({ page }) => {
  await openMat(page, 'scenario=last&speed=4');
  for (let i = 0; i < 12; i++) {
    const k = await nextDecision(page);
    if (k === 'over') break;
    if (k === 'main') {
      const leader = page.locator(`${MY_LEADER}[data-glyph="attack"]`);
      if (await leader.count()) {
        await leader.tap();
        await chooseAttack(page);
        await page.locator(OPP_LEADER).tap();
        await page.locator('#confirm-attack').tap();
      } else await page.getByTestId('end-turn').tap();
    } else {
      const veil = page.locator('.hand-veil:not(.plain)');
      if (await veil.isVisible()) await touch(veil);
      await page.locator('#take-hit, #trigger-hand').first().tap();
    }
    await page.waitForTimeout(300);
  }
  await onMat(page);
  await expect(prompt(page)).toContainText(/Player [12] wins/);
  await expect(page.locator('#rematch-btn')).toBeVisible();
});

test('by keyboard: the focus is on the plate’s Next move, and its key works there', async ({
  page,
}) => {
  await matGame(page, 'scenario=a11y-m3&speed=step');
  await page.getByTestId('end-turn').focus();
  await page.keyboard.press('Enter');
  const next = plate(page).locator('#next-btn:not([aria-disabled="true"])');
  await expect(next).toBeFocused({ timeout: 20_000 });
  // (NVDA passes the key to the page only inside it.)
  await expect(page.locator('[role="application"] #next-btn')).toHaveCount(1);
  await expect(page.locator('[role="application"] #skip-btn')).toHaveCount(1);
  const lines = page.locator('.log-row');
  const before = await lines.count();
  await page.keyboard.press('.');
  await expect.poll(() => lines.count()).toBeGreaterThan(before);
});

test('the menu paces the AI', async ({ page }) => {
  await matGame(page, `${LATE}&speed=step`);
  await page.locator('.mat-menu').tap();
  const fast = page.getByRole('radiogroup', { name: 'AI speed' }).getByRole('radio').last();
  expect((await box(fast)).height).toBeGreaterThanOrEqual(44);
  await fast.tap();
  await expect(fast).toHaveAttribute('aria-checked', 'true');
  await page.getByRole('button', { name: 'Pause' }).tap();
  await page.keyboard.press('Escape');
  await page.getByTestId('end-turn').tap();
  // Paused: the plate is the way on.
  await expect(plate(page).locator('#pause-btn')).toContainText('Resume');
  await plate(page).locator('#pause-btn').tap();
  await expect(plate(page).locator('#pause-btn')).toHaveCount(0);
});

test('the mat arriving takes over the focus from the rail', async ({ page }) => {
  await page.setViewportSize(SIDEWAYS);
  await startGame(page, `${LATE}&speed=step`);
  await page.locator('#endturn-btn').focus();
  await page.evaluate(() => {
    window.localStorage.setItem('optcg.playmat.v1', 'on');
    window.dispatchEvent(new StorageEvent('storage', { key: 'optcg.playmat.v1', newValue: 'on' }));
  });
  await expect(plate(page)).toHaveCount(1);
  await expect(page.locator('.mat-end button')).toBeFocused();
});

const COUNTERS = ['OP01-010', 'ST01-003', 'OP01-012', 'OP01-023', 'OP01-010'];
/** Player 2 attacks; Player 1 has a hand of Counters, an Event among them, and so many Blockers. */
const siege = (blockers: number, hand = [...COUNTERS, 'OP17-055', 'OP17-056'], don = 3) => {
  const s = structuredClone(SCENARIOS['defend']!);
  s.p1.leader = 'OP17-039';
  s.p1.hand = hand;
  s.p1.characters = many('OP09-072', blockers);
  s.p1.costArea = { active: don, rested: 0 };
  return json(s);
};
/** Their Leader attacks yours, and your hand is shown. */
async function besieged(page: Page, query: string, size: { width: number; height: number }) {
  await openMat(page, `${query}&speed=4`, size);
  expect(await nextDecision(page)).toBe('main');
  await page.locator(MY_LEADER).tap();
  await chooseAttack(page);
  await page.locator(OPP_LEADER).tap();
  await page.locator('#confirm-attack').tap();
  const step = await nextDecision(page);
  await touch(page.locator('.hand-veil'));
  return step;
}

/** What the player reads on the cards that the panel is over: marks of the hand, then the rest. */
const covered = async (page: Page) => {
  const b = await box(prompt(page));
  const out: string[] = [];
  for (const sel of ['.bc[data-zone="hand"] .tg', '.arrow-label', '.life-count.top'])
    for (const l of await page.locator(`.board ${sel} >> visible=true`).all())
      if (hit(b, await box(l))) out.push(`${sel} ${await l.textContent()}`);
  return out;
};

for (const [name, size] of [
  ...BOTH,
  ['sideways, 11 inches', { width: 1194, height: 834 }],
] as const)
  for (const [step, blockers] of [
    ['block', 1],
    ['block', 2],
    ['block', 5],
    ['counter', 0],
  ] as const)
    test(`${name}: every control of the defense is in sight (${step} step, ${blockers} to block)`, async ({
      page,
    }) => {
      expect(await besieged(page, siege(blockers), size)).toBe(step);
      const p = prompt(page);
      const lit = page.locator('[data-zone="hand"][data-glyph="play"]');
      const whole = async () => {
        // Nothing to scroll for.
        await expect
          .poll(() => p.locator('.dec-body').evaluate((e) => e.scrollHeight - e.clientHeight))
          .toBeLessThanOrEqual(1);
        await expect(p.locator('#hide-hand')).toBeVisible();
        await expect.poll(() => cut(p)).toEqual([]);
        await onMat(page, [
          page.locator(MY_LEADER),
          page.locator(OPP_LEADER),
          ...(await page.locator('[data-zone="hand"].bc.legal').all()),
        ]);
        await expect.poll(() => covered(page)).toEqual([]);
      };
      await whole();
      await expect(p).toContainText(/tap (the )?lit cards/i);
      // Every Counter is there by name too, for the keyboard; one that has the focus shows.
      const names = p.getByRole('group', { name: 'Counter', exact: true }).getByRole('button');
      await expect(names).toHaveCount(5);
      await names.last().focus();
      expect((await box(names.last())).width).toBeGreaterThan(60);
      await expect
        .poll(async () => inside(await box(names.last()), await box(p.locator('.dec-body'))))
        .toBe(true);
      await page.keyboard.press('Space');
      await expect(names.last()).toHaveAttribute('aria-pressed', 'true');
      await expect(p).toContainText('more stops it: tap another lit card');
      await whole();
      await touch(lit.first());
      await whole();
      if (step === 'block') {
        // A Blocker, and the way back that keeps the Counters.
        const blocker = page.locator('[data-zone="my-chars"].bc').first();
        await blocker.tap();
        await expect(p.locator('#commit-defence')).toContainText('Block with');
        await whole();
        await p.getByRole('button', { name: 'No block' }).tap();
        await expect(p.getByRole('button', { name: 'No block' })).toHaveAttribute(
          'aria-pressed',
          'true',
        );
        await expect(p.getByRole('button', { name: /^Block with/ })).toHaveCount(0);
        await expect(names.and(page.locator('[aria-pressed="true"]'))).toHaveCount(2);
      }
      await p.getByRole('button', { name: /^Clear/ }).tap();
      await expect(p.locator('[aria-pressed="true"]')).toHaveCount(step === 'block' ? 1 : 0);
      await p.locator('#hide-hand').tap();
      await expect(page.locator('.hand-veil')).toBeVisible();
    });

for (const [name, size] of BOTH) {
  test(`${name}: the defense leaves the marks on the cards, the Blocker’s name and Life in sight`, async ({
    page,
  }) => {
    expect(await besieged(page, siege(2, COUNTERS), size)).toBe('block');
    const clear = () => expect.poll(() => covered(page)).toEqual([]);
    await clear();
    await touch(page.locator('[data-zone="hand"].bc').first());
    await expect(page.locator('.board [data-zone="hand"] .tg.you')).toHaveText('+1000 ✓');
    await clear();
    await page.locator('[data-zone="my-chars"].bc').first().tap();
    await expect(page.locator('.board .arrow-label')).toContainText('Blocked by');
    await clear();
    await onMat(page, [
      page.locator(MY_LEADER),
      page.locator(OPP_LEADER),
      ...(await page.locator('.bc.legal').all()),
    ]);
  });

  for (const [what, hand, don, blockers, says] of [
    ['only an Event', ['OP17-055', 'OP01-025'], 3, 0, 'Event Counters: tap a lit card'],
    ['an Event it cannot pay for', ['OP17-076'], 3, 0, 'Event Counters: tap a lit card'],
    ['an Event and a block to decide', ['OP17-055'], 3, 1, 'Event Counters: after the block'],
    ['an Event without the DON!!', ['OP07-076'], 0, 0, 'Event Counters: none you can use now'],
    ['no Counter at all', ['OP01-025'], 3, 0, 'No Counter cards in hand'],
  ] as const)
    test(`${name}: the Counter line is true with ${what}`, async ({ page }) => {
      await besieged(page, siege(blockers, [...hand], don), size);
      const p = prompt(page);
      const line = p.getByRole('group', { name: 'Counter', exact: true });
      await expect(line).toBeVisible();
      await expect(line).toHaveText(says);
      // Nor does the button ask for a card that is not there to stage.
      await expect(p.locator('.dec-foot .btn').first()).toHaveText(/no Counter cards/i);
      // The hint does not go with a row that is not shown.
      const hint = p.locator('.lanehd > .subtle');
      await expect(hint).toBeVisible();
      await expect(hint).toContainText('Tap lit cards to use them');
      await expect
        .poll(() => p.locator('.dec-body').evaluate((e) => e.scrollHeight - e.clientHeight))
        .toBeLessThanOrEqual(1);
      const lit = page.locator('[data-zone="hand"][data-glyph="play"]');
      await expect(lit).toHaveCount(says.includes('tap') ? 1 : 0);
      await onMat(page, [page.locator(MY_LEADER), page.locator(OPP_LEADER), ...(await lit.all())]);
      if (hand[0] !== 'OP17-076') return;
      // Tapped, it says so before it is wasted, and again when it is activated.
      await touch(lit);
      const bar = page.locator('.actionbar.event');
      await settledBox(bar);
      for (const m of await bar.getByRole('menuitem').all())
        expect((await box(m)).height).toBeGreaterThan(43.5);
      await expect(bar).toContainText('can’t pay its cost now');
      await bar.locator('#bar-event').tap();
      await expect(page.locator('.mat-toast.why')).toContainText('its cost can’t be paid');
      await expect(lit).toHaveCount(1);
      expect(await nextDecision(page)).toBe('counter');
    });
}

test('an error put away stays away, and shows when the same move is refused again', async ({
  page,
}) => {
  await matGame(page, LATE);
  /** (No legal tap makes one: the game's own controller is asked for a move that is not there.) */
  const ctl = (what: 'refused' | 'drawn') =>
    page.locator('.mat-plate').evaluate((el, what) => {
      type Fiber = { memoizedProps?: { g?: { ctl: unknown } }; return: Fiber | null };
      const key = Object.keys(el).find((k) => k.startsWith('__reactFiber'))!;
      let f: Fiber | null = (el as unknown as Record<string, Fiber>)[key]!;
      while (f && !f.memoizedProps?.g) f = f.return;
      const ctl = f!.memoizedProps!.g!.ctl as {
        act(a: { type: 'playCard'; card: string }): boolean;
        bump(): void;
      };
      if (what === 'drawn') ctl.bump();
      else if (ctl.act({ type: 'playCard', card: 'not-a-card' })) throw new Error('It was played');
    }, what);
  const note = page.locator('.mat-toast.error');
  await ctl('refused');
  await expect(note).toContainText('That move couldn’t be applied.');
  const words = await note.locator('p').textContent();
  await note.getByRole('button', { name: 'Close this note' }).tap();
  await expect(note).toHaveCount(0);
  await ctl('drawn');
  await page.waitForTimeout(200);
  await expect(note).toHaveCount(0);
  // The same mistake, with no good move in between.
  await ctl('refused');
  await expect(note.locator('p')).toHaveText(words!);
});

for (const [width, height] of [
  [1133, 744], // iPad mini
  [1180, 750],
  [1280, 720],
  [1024, 768],
] as const)
  test(`${width}x${height}: a search’s three cards and their words fit without scrolling`, async ({
    page,
  }) => {
    const size = { width, height };
    await matGame(page, `${search('OP17-032', [FILLER, FILLER, 'OP17-033'])}&speed=4`, size);
    await page.locator('[data-zone="hand"][data-card="OP17-032"]').tap();
    await page.getByRole('menuitem', { name: /^Play/ }).tap();
    if ((await nextDecision(page)) === 'optional') await page.locator('#use-btn').tap();
    await expect(page.locator('#decision')).toHaveAttribute('data-kind', 'choose');
    await onMat(page);
    await sheet(page, size);
    const body = prompt(page).locator('.dec-body');
    await expect(body.locator('.bc')).toHaveCount(3);
    expect(await body.evaluate((e) => e.scrollHeight - e.clientHeight)).toBeLessThanOrEqual(1);
    // Two neighbors that cannot be chosen: each has its own words, whole and apart.
    const labels = await body.locator('.spread-off').evaluateAll((all) =>
      all.map((l) => {
        const range = document.createRange();
        range.selectNodeContents(l);
        const { left, right } = range.getBoundingClientRect();
        return { left, right, size: parseFloat(getComputedStyle(l).fontSize) };
      }),
    );
    expect(labels).toHaveLength(2);
    labels.sort((a, b) => a.left - b.left);
    expect(labels[1]!.left - labels[0]!.right).toBeGreaterThanOrEqual(8);
    for (const l of labels) expect(l.size).toBeGreaterThanOrEqual(12);
  });
