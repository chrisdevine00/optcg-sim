/**
 * Playmat mode by keyboard and screen reader (accessibility.md §3, §9): every control is a Tab stop in a
 * sensible order and can be seen while it has the focus, a decision is said once, and Escape closes one
 * thing at a time, the topmost first.
 */
import { expect, test, type Page } from '@playwright/test';
import { SCENARIOS } from '../src/play/setup/scenarios.ts';
import { nextDecision, skipByKeyboard } from './game-support.ts';
import { BOTH, matGame, openMat, SIDEWAYS, UPRIGHT } from './support/mat.ts';
import { state, turn, turned } from './support/turn.ts';

const json = (s: unknown) =>
  `scenario=json:${Buffer.from(JSON.stringify(s)).toString('base64url')}`;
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

test('a decision is said once, and a turn of the iPad does not say it again', async ({ page }) => {
  await matGame(page, 'scenario=a11y-m3&speed=step&seed=9');
  await nextDecision(page);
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
  const said = () => page.evaluate(() => (window as unknown as { said: string[] }).said);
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
  expect(all.filter((t, i) => all.indexOf(t) !== i)).toEqual([]);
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
  await turn(page, turned(SIDEWAYS));
  await turn(page, SIDEWAYS);
  expect((await said()).slice(count)).toEqual([]);
});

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
