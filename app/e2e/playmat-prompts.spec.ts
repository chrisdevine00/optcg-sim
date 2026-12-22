/**
 * Playmat mode, played by touch alone: every decision, note and result is on the mat, where a finger
 * can answer it, clear of the cards it is about and of End turn (src/play/mat/place.ts).
 */
import { expect, test, type Locator, type Page } from '@playwright/test';
import { chooseAttack, nextDecision, startGame } from './game-support.ts';
import { BOTH, box, hit, inside, matGame, openMat, SIDEWAYS } from './support/mat.ts';

const json = (s: unknown) =>
  `scenario=json:${Buffer.from(JSON.stringify(s)).toString('base64url')}`;
const LATE = 'scenario=late&seed=7';
const FILLER = 'ST05-007';
const many = (id: string, n: number) => Array.from({ length: n }, () => id);

/** Saul searches the top cards of the deck for an {Elbaph} card. */
const SEARCH = json({
  mode: 'ai',
  seed: 9,
  turn: 3,
  activePlayer: 'p1',
  firstPlayer: 'p1',
  p1: {
    leader: 'OP17-058',
    life: many(FILLER, 3),
    hand: ['OP17-089', FILLER, 'OP17-094', FILLER],
    costArea: { active: 6, rested: 2 },
    deck: [FILLER, 'OP17-094', FILLER, ...many(FILLER, 10)],
  },
  p2: { leader: 'ST04-001', life: many(FILLER, 2), hand: [], deck: many('OP01-012', 10) },
});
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
          .locator('.mat-btn, .mat-last-row, .actionbar, .mat-menu, .spread-back')
          .all()),
        ...cards,
      ];
      for (const c of clear)
        if (!(await p.getAttribute('class'))!.includes('sheet') || c === cards[0])
          if (hit(b, await box(c))) wrong.push(`over ${(await c.getAttribute('class')) ?? ''}`);
      return wrong;
    })
    .toEqual([]);
  // Each of its buttons is a finger's size; those that answer are in sight, whatever scrolls.
  await expect
    .poll(() =>
      p.locator('button:visible').evaluateAll((all) =>
        all
          .filter((b) => {
            const r = b.getBoundingClientRect();
            const top = document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2);
            return r.height < 43.5 || (!b.closest('.dec-body') && !b.contains(top));
          })
          .map((b) => b.textContent),
      ),
    )
    .toEqual([]);
  // No prompt is waiting next to a live End turn.
  await expect(
    page.locator('[data-testid="end-turn"]:not([aria-disabled="true"], :disabled)'),
  ).toHaveCount(0);
  // The hidden copy has none of the answers.
  await expect(page.locator('.mat-rail .decision-rest button, .mat-rail #decision')).toHaveCount(0);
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
    await theirs.tap();
    await onMat(page, [mine, theirs]);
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
    // It is beside the attacked card, not in a corner.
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
      // Once: not also spread over the board, nor as a list of names.
      await expect(page.locator('.zone.spread')).toHaveCount(0);
      await expect(prompt(page).locator('.opts')).toHaveCount(0);
      await expect(prompt(page).locator('.bc.off')).toHaveCount(off);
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
      if (await no.count()) await no.first().tap();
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
    await onMat(page);
    await centred(page);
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

test('a won game: the result is over the victory’s words, and Rematch deals again', async ({
  page,
}) => {
  await matGame(page, 'scenario=lethal&speed=4');
  await page.locator(MY_LEADER).tap();
  await chooseAttack(page);
  await page.locator(OPP_LEADER).tap();
  await page.locator('#confirm-attack').tap();
  expect(await nextDecision(page)).toBe('over');
  await onMat(page);
  await expect(prompt(page)).toContainText(/You win/i);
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
