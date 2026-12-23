/**
 * Playmat mode by keyboard and screen reader (accessibility.md §3, §9): every control is a Tab stop in a
 * sensible order and can be seen while it has the focus, a decision is said once, and Escape closes one
 * thing at a time, the topmost first.
 */
import { expect, test, type Page } from '@playwright/test';
import { SCENARIOS } from '../src/play/setup/scenarios.ts';
import { nextDecision, serveArt, skipByKeyboard, startGame } from './game-support.ts';
import { BOTH, matGame, openMat, SIDEWAYS, UPRIGHT } from './support/mat.ts';
import { state, turn } from './support/turn.ts';

const json = (s: unknown) =>
  `scenario=json:${Buffer.from(JSON.stringify(s)).toString('base64url')}`;
const FILLER = 'ST05-007';
const many = (id: string, n: number) => Array.from({ length: n }, () => id);
/** Saul's search of the deck: a choice in the bottom sheet. */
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
const LATE = 'scenario=late&seed=7&speed=step';
const MY_LEADER = '[data-zone="my-row"].bc-leader';
const OPP_LEADER = '[data-zone="opp-row"].bc-leader';
const HAND = '[data-zone="hand"].bc';

test.describe.configure({ mode: 'parallel' });
test.beforeEach(({ page: _page }, info) => {
  test.skip(info.project.name !== '720p', 'sets its own sizes: one run is enough');
});

/** Player 1 defends with Counters in hand, all by keyboard. */
async function defending(page: Page, size = SIDEWAYS) {
  const s = structuredClone(SCENARIOS['defend']!);
  s.p1.leader = 'OP17-039';
  s.p1.hand = ['OP01-010', 'ST01-003', 'OP01-012', 'OP17-055'];
  s.p1.characters = [];
  await openMat(page, `${json(s)}&speed=4`, size);
  expect(await nextDecision(page)).toBe('main');
  // (Once more if the prompt took the focus as it opened.)
  await expect(async () => {
    await page.locator(MY_LEADER).focus();
    await page.keyboard.press('a');
    await expect(page.locator('[data-zone="opp-row"]:focus')).toHaveCount(1, { timeout: 500 });
  }).toPass();
  await page.keyboard.press('Enter');
  await expect(page.locator('#confirm-attack')).toBeFocused();
  await page.keyboard.press('Enter');
  expect(await nextDecision(page)).toBe('counter');
  await reveal(page);
}
const reveal = async (page: Page) => {
  await page.locator('.hand-veil').press('Enter');
  await expect(page.locator(`${HAND}[data-glyph="play"]`)).not.toHaveCount(0);
  await page.waitForTimeout(300);
};

interface Stop {
  at: string;
  /** What keeps it from being seen; empty when it is. */
  hidden: string;
}
/** One round of Tab from the top of the page: each stop, and whether it can be seen. */
async function round(page: Page): Promise<Stop[]> {
  const stops: Stop[] = [];
  for (let i = 0; i < 80; i++) {
    if (i === 0) await page.locator('.skip-link').focus();
    else await page.keyboard.press('Tab');
    // (What the focus opens has opened.)
    await page.waitForTimeout(60);
    const stop = await page.evaluate(() => {
      const e = document.activeElement as HTMLElement | null;
      if (!e || e === document.body || e === document.documentElement) return null;
      const r = e.getBoundingClientRect();
      const at =
        e.dataset.zone ??
        (e.id ||
          (e.closest('.log') && 'log') ||
          e.dataset.testid ||
          ['skip-link', 'mat-menu'].find((c) => e.classList.contains(c)) ||
          e.getAttribute('aria-label') ||
          e.textContent!.trim());
      const s = getComputedStyle(e);
      const seen = [0.5, 0.1, 0.25, 0.75, 0.9].some((fy) =>
        [0.5, 0.1, 0.9].some((fx) => {
          const hit = document.elementFromPoint(r.x + r.width * fx, r.y + r.height * fy);
          return !!hit && (e.contains(hit) || hit.contains(e));
        }),
      );
      const ring =
        (s.outlineStyle !== 'none' && parseFloat(s.outlineWidth) >= 2) || s.boxShadow !== 'none';
      const hidden = [
        !seen && 'covered or off the window',
        Math.min(r.width, r.height) < 8 && 'too small',
        !ring && 'no focus ring',
      ]
        .filter(Boolean)
        .join(', ');
      return { at, hidden };
    });
    if (!stop) return stops;
    if (stops.length > 0 && stops[0]!.at === stop.at) return stops;
    stops.push(stop);
  }
  throw new Error(`Tab never came round: ${stops.map((s) => s.at).join(' > ')}`);
}
const BOARD = ['opp-id', 'opp-row', 'opp-chars', 'mid', 'my-chars', 'my-row', 'hand'];

for (const [name, size] of BOTH) {
  test(`${name}: Tab goes over the board, the plate and the hidden panels, each stop in sight`, async ({
    page,
  }) => {
    await matGame(page, LATE, size);
    const stops = await round(page);
    expect(stops.filter((s) => s.hidden)).toEqual([]);
    const at = stops.map((s) => s.at);
    expect(at.slice(0, 8)).toEqual(['skip-link', ...BOARD]);
    const plate = ['mat-menu', 'mat-last', 'rewind-btn', 'endturn-btn'].map((x) => at.indexOf(x));
    expect(plate).toEqual([...plate].sort((a, b) => a - b));
    expect(plate[0]).toBeGreaterThan(7);
    expect(at).toContain('log');
  });

  test(`${name}: Tab reaches every answer of a defense, and shows the one it is on`, async ({
    page,
  }) => {
    await defending(page, size);
    // (Read first: Tab off the end of the page leaves the window, and that hides the hand again.)
    const mine = await page
      .locator('#decision button:visible')
      .evaluateAll((all) => all.map((e) => e.id || e.textContent!.trim()));
    expect(mine.length).toBeGreaterThanOrEqual(2);
    const stops = await round(page);
    expect(stops.filter((s) => s.hidden)).toEqual([]);
    const at = stops.map((s) => s.at);
    expect(at.filter((x) => mine.includes(x)).sort()).toEqual([...mine].sort());
    expect(at.indexOf('mat-menu')).toBeGreaterThan(at.indexOf('hand'));
    expect(at.indexOf('take-hit')).toBeGreaterThan(at.indexOf('mat-menu'));
    // Turned, the same (the hand is spread by hand only where it peeks).
    await turn(page, size === SIDEWAYS ? UPRIGHT : SIDEWAYS);
    await reveal(page);
    const own = (l: Stop[]) => l.filter((s) => !/Spread hand/.test(s.at));
    expect(own(await round(page))).toEqual(own(stops));
  });
}

/** Everything the live regions say from now on. */
async function hear(page: Page) {
  await page.evaluate(() => {
    const w = window as unknown as { said: string[] };
    w.said = [];
    for (const id of ['announce-polite', 'announce-assertive'])
      new MutationObserver((all) => {
        const text = all.flatMap((m) =>
          m.type === 'characterData'
            ? [m.target.textContent]
            : [...m.addedNodes].map((n) => n.textContent),
        );
        w.said.push(...text.filter((t): t is string => !!t?.trim()));
      }).observe(document.getElementById(id)!, {
        childList: true,
        characterData: true,
        subtree: true,
      });
  });
  return () => page.evaluate(() => (window as unknown as { said: string[] }).said);
}
const twice = (all: string[]) => all.filter((t, i) => all.indexOf(t) !== i);

for (const [name, size] of BOTH) {
  const other = size === SIDEWAYS ? UPRIGHT : SIDEWAYS;
  test(`${name}: a decision is said once, and a turn of the iPad does not say it again`, async ({
    page,
  }) => {
    await matGame(page, 'scenario=a11y-m3&speed=step&seed=9', size);
    await nextDecision(page);
    const said = await hear(page);
    await page.locator(MY_LEADER).focus();
    await page.keyboard.press('e');
    for (let i = 0; i < 100; i++) {
      const kind = await page.locator('#decision').getAttribute('data-kind');
      if (kind === 'block' || kind === 'counter') break;
      if (kind === 'optional') await skipByKeyboard(page);
      if (await page.locator('.mat-plate #next-btn:not([aria-disabled="true"])').count())
        await page.keyboard.press('.');
      await page.waitForTimeout(100);
    }
    const panel = page.locator('#decision');
    await expect(panel).toHaveAttribute('data-kind', /block|counter/);
    await page.waitForTimeout(600);
    const all = await said();
    expect(all.filter((t) => /attacks your Leader\. /.test(t))).toHaveLength(1);
    // Nor is anything else said twice.
    expect(twice(all)).toEqual([]);
    // The panel is there once, a region named for the question, and the focus is in it.
    await expect(panel).toHaveCount(1);
    await expect(
      page.getByRole('region', { name: (await page.locator('#decision-title').textContent())! }),
    ).toHaveCount(1);
    await expect(page.locator('#decision :focus')).toHaveCount(1);
    // Both live regions are from the load of the page, outside what the mat replaces.
    await expect(page.locator('#announce-polite[aria-live="polite"]')).toHaveCount(1);
    await expect(page.locator('#announce-assertive[aria-live="assertive"]')).toHaveCount(1);
    const count = (await said()).length;
    await turn(page, other);
    await turn(page, size);
    expect((await said()).slice(count)).toEqual([]);
  });

  test(`${name}: a choice in the sheet is said once, and so is a turn of the iPad`, async ({
    page,
  }) => {
    await matGame(page, `${SEARCH}&speed=4`, size);
    const said = await hear(page);
    await page.locator(`${HAND}[data-card="OP17-089"]`).focus();
    await page.keyboard.press('Enter');
    await page.getByRole('menuitem', { name: /^Play/ }).press('Enter');
    if ((await nextDecision(page)) === 'optional') await page.locator('#use-btn').press('Enter');
    const sheet = page.locator('#decision.sheet');
    await expect(sheet).toHaveAttribute('data-kind', 'choose');
    await page.waitForTimeout(900);
    const all = await said();
    const title = (await page.locator('#decision-title').textContent())!;
    // (One sentence has the play, the effect and what is asked.)
    expect(all.filter((t) => /add up to 1 \{Elbaph\} card/.test(t))).toHaveLength(1);
    expect(twice(all)).toEqual([]);
    await expect(page.getByRole('region', { name: title })).toHaveCount(1);
    await expect(page.locator('#decision :focus, .mat-sheet-cards :focus')).toHaveCount(1);
    await turn(page, other);
    await turn(page, size);
    expect((await said()).slice(all.length)).toEqual([]);
  });
}

const dock = (page: Page) => page.getByRole('dialog', { name: /^Card details: / });

test('I opens the card’s dialog, and closing it gives the focus back', async ({ page }) => {
  await matGame(page, LATE);
  for (const sel of [MY_LEADER, OPP_LEADER, HAND]) {
    const card = page.locator(sel).first();
    for (const close of ['Escape', 'Enter']) {
      await card.focus();
      await page.keyboard.press('i');
      await expect(dock(page)).toBeVisible();
      await expect(dock(page).getByRole('button', { name: /^Close/ })).toBeFocused();
      await page.keyboard.press(close);
      await expect(dock(page)).toHaveCount(0);
      await expect(card).toBeFocused();
    }
  }
});

test('Escape closes the topmost thing only: the menu, then the card’s bar', async ({ page }) => {
  await matGame(page, LATE);
  await page.locator(MY_LEADER).focus();
  await page.keyboard.press('Enter');
  const bar = page.getByRole('menuitem', { name: /^Attack/ });
  await expect(bar).toBeVisible();
  await page.locator('.mat-menu').focus();
  await page.keyboard.press('Enter');
  await expect(page.locator('.game-menu')).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(page.locator('.game-menu')).toHaveCount(0);
  await expect(bar).toBeVisible();
  await expect(page.locator('.mat-menu')).toBeFocused();
  await page.keyboard.press('Escape');
  await expect(bar).toHaveCount(0);
  await expect(page.locator(MY_LEADER)).toBeFocused();
});

test('Escape closes a note about a tap before the bar under it', async ({ page }) => {
  await matGame(page, LATE);
  await page.locator(MY_LEADER).focus();
  await page.keyboard.press('Enter');
  const bar = page.getByRole('menuitem', { name: /^Attack/ });
  await expect(bar).toBeVisible();
  await page.locator(OPP_LEADER).focus();
  await page.keyboard.press('+');
  const note = page.locator('.mat-toast.why');
  await expect(note).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(note).toHaveCount(0);
  await expect(bar).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(bar).toHaveCount(0);
});

for (const [name, size] of BOTH)
  test(`${name}: Escape closes a card’s dialog before it takes back what is staged`, async ({
    page,
  }) => {
    await defending(page, size);
    const card = page.locator(`${HAND}[data-glyph="play"]`).first();
    await card.focus();
    await page.keyboard.press('Enter');
    const staged = page.locator('.board [data-zone="hand"] .tg.you');
    await expect(staged).toHaveCount(1);
    const before = await state(page);
    // From inside it, and with the focus back on the board.
    for (const inside of [true, false]) {
      await page.locator(OPP_LEADER).focus();
      await page.keyboard.press('i');
      await expect(dock(page)).toBeVisible();
      if (!inside) await card.focus();
      await page.keyboard.press('Escape');
      await expect(dock(page)).toHaveCount(0);
      await expect(staged).toHaveCount(1);
      expect((await state(page)).chosen).toEqual(before.chosen);
      await expect(inside ? page.locator(OPP_LEADER) : card).toBeFocused();
    }
    await page.keyboard.press('Escape');
    await expect(staged).toHaveCount(0);
    await expect(page.locator('#decision')).toHaveAttribute('data-kind', 'counter');
  });

for (const [name, mat] of [
  ['the mat', true],
  ['the side panel', false],
] as const)
  test(`${name}: with the focus on ≡, E does not end the turn`, async ({ page }) => {
    if (mat) await matGame(page, LATE);
    else {
      await page.setViewportSize(SIDEWAYS);
      await startGame(page, LATE);
    }
    const end = page.locator('#endturn-btn:visible');
    await expect(end).toHaveCount(1);
    const menu = page.getByRole('button', { name: 'Game menu' });
    await menu.focus();
    await page.keyboard.press('e');
    await page.waitForTimeout(400);
    await expect(page.locator('.mid-turn')).toContainText('Your turn');
    await expect(menu).toBeFocused();
    // The key itself works from End turn.
    await end.focus();
    await page.keyboard.press('e');
    await expect(page.locator('.mid-turn')).toContainText('Opponent’s turn');
  });

/** What passes by, not kept: it has no close button and is not a dialog. */
const passing = (page: Page) => page.locator('.dock:not(.pinned)');
const STAGED = '.board [data-zone="hand"] .tg.you';

for (const [name, size] of BOTH) {
  /** One Counter staged, and the preview its focus opened closed again. */
  const staged = async (page: Page) => {
    await defending(page, size);
    const card = page.locator(`${HAND}[data-glyph="play"]`).first();
    await card.focus();
    await page.keyboard.press('Enter');
    await expect(page.locator(STAGED)).toHaveCount(1);
    await expect(passing(page)).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(passing(page)).toHaveCount(0);
    await expect(page.locator(STAGED)).toHaveCount(1);
    return card;
  };

  test(`${name}: Escape closes the preview the focus opened before it takes back what is staged`, async ({
    page,
  }) => {
    const card = await staged(page);
    await page.locator(OPP_LEADER).focus();
    await expect(passing(page)).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(passing(page)).toHaveCount(0);
    await expect(page.locator(STAGED)).toHaveCount(1);
    await expect(page.locator(OPP_LEADER)).toBeFocused();
    // It does not come back by itself.
    await page.waitForTimeout(600);
    await expect(passing(page)).toHaveCount(0);
    await page.keyboard.press('Escape');
    await expect(page.locator(STAGED)).toHaveCount(0);
    await expect(card).toBeVisible();
  });

  test(`${name}: a preview under the mouse costs no extra Escape`, async ({ page }) => {
    await staged(page);
    await page.mouse.move(size.width / 2, 2);
    const at = (await page.locator(OPP_LEADER).boundingBox())!;
    await page.mouse.move(at.x + at.width / 2, at.y + at.height / 2, { steps: 3 });
    await expect(passing(page)).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(page.locator(STAGED)).toHaveCount(0);
  });

  test(`${name}: Escape closes the trash viewer, the spread hand, and only that`, async ({
    page,
  }) => {
    await staged(page);
    await page.locator('[data-zid="trash"]').press('Enter');
    const viewer = page.locator('.trash-viewer');
    await expect(viewer).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(viewer).toHaveCount(0);
    await expect(page.locator(STAGED)).toHaveCount(1);
    // (V spreads the hand both ways up, though only sideways has a button for it.)
    await page.locator('[data-zid="trash"]').focus();
    await page.keyboard.press('v');
    const spread = page.locator('.zone.spread');
    await expect(spread).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(spread).toHaveCount(0);
    await expect(page.locator('.tg.you')).toHaveCount(1);
  });

  test(`${name}: Escape closes the trash viewer and the spread hand before a card’s bar`, async ({
    page,
  }) => {
    await matGame(page, LATE, size);
    await page.locator(MY_LEADER).focus();
    await page.keyboard.press('Enter');
    const bar = page.getByRole('menuitem', { name: /^Attack/ });
    await expect(bar).toBeVisible();
    await page.locator('[data-zid="trash"]').press('Enter');
    await expect(page.locator('.trash-viewer')).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(page.locator('.trash-viewer')).toHaveCount(0);
    await expect(bar).toBeVisible();
    await page.locator('[data-zid="trash"]').focus();
    await page.keyboard.press('v');
    await expect(page.locator('.zone.spread')).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(page.locator('.zone.spread')).toHaveCount(0);
    await expect(bar).toBeVisible();
  });

  test(`${name}: Escape closes Watch’s drawer, or the card’s dialog over it, one at a time`, async ({
    page,
  }) => {
    await page.setViewportSize(size);
    await page.addInitScript(() => window.localStorage.setItem('optcg.playmat.v1', 'on'));
    await serveArt(page);
    await page.goto(
      './watch?a=training%3Afranky-base&b=training%3Afranky-gp&ta=rookie&tb=rookie&seed=7&start=1',
    );
    await expect(page.locator('.mat-plate')).toHaveCount(1, { timeout: 30_000 });
    await page.locator('.mat-plate #next-btn').press('Enter');
    await expect(page.getByTestId('watch-status')).toHaveText('Stopped before the next move.', {
      timeout: 30_000,
    });
    const drawer = page.getByRole('dialog', { name: 'Reasons and notes' });
    const open = async () => {
      await page.getByRole('button', { name: 'Reasons', exact: true }).press('Enter');
      await expect(drawer).toBeVisible();
    };
    const card = page.locator(MY_LEADER);
    // A dialog over the open drawer, with the focus back on the board: the dialog is the topmost.
    await open();
    await card.focus();
    await page.keyboard.press('i');
    await expect(dock(page)).toBeVisible();
    await page.locator(OPP_LEADER).focus();
    await page.keyboard.press('Escape');
    await expect(dock(page)).toHaveCount(0);
    await expect(drawer).toBeVisible();
    // So is what the focus opened.
    await card.focus();
    await expect(passing(page)).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(passing(page)).toHaveCount(0);
    await expect(drawer).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(drawer).toHaveCount(0);
  });
}
