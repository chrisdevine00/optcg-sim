/**
 * Playmat mode next to the normal layout's side panel (src/play/rail/stack.ts): the panel's sections
 * are the panel's own, the menu is over whatever is open on the mat, and Watch's drawer is one page.
 */
import { expect, test, type Locator, type Page } from '@playwright/test';
import { SCENARIOS } from '../src/play/setup/scenarios.ts';
import { chooseAttack, nextDecision, serveArt } from './game-support.ts';
import { BOTH, box, inside, matGame, SIDEWAYS } from './support/mat.ts';

const LATE = 'scenario=late&seed=7&speed=step';
const WATCH =
  './watch?a=training%3Afranky-base&b=training%3Afranky-gp&ta=rookie&tb=rookie&seed=7&start=1';
const MY_LEADER = '[data-zone="my-row"].bc-leader';

test.describe.configure({ mode: 'parallel' });
test.use({ hasTouch: true });
test.beforeEach(({ page: _page }, info) => {
  test.skip(info.project.name !== '720p', 'sets its own sizes: one run is enough');
});

const menu = (page: Page) => page.locator('.game-menu');
const shows = (page: Page) => menu(page).getByRole('menuitem', { name: /Show: / });
const drawer = (page: Page) => page.locator('.mat-drawer');
const setMode = (page: Page, on: boolean) =>
  page.evaluate(
    (v) => {
      window.localStorage.setItem('optcg.playmat.v1', v);
      window.dispatchEvent(new StorageEvent('storage', { key: 'optcg.playmat.v1', newValue: v }));
    },
    on ? 'on' : 'off',
  );

/** Saul's search of the deck: a choice in the bottom sheet. */
const search = () => {
  const filler = (n: number) => Array.from({ length: n }, () => 'ST05-007');
  const s = {
    mode: 'ai',
    seed: 9,
    turn: 3,
    activePlayer: 'p1',
    firstPlayer: 'p1',
    p1: {
      leader: 'OP17-058',
      life: filler(3),
      hand: ['OP17-089', ...filler(2)],
      costArea: { active: 6, rested: 2 },
      deck: ['ST05-007', 'OP17-094', ...filler(10)],
    },
    p2: { leader: 'ST04-001', life: filler(2), hand: [], deck: filler(10) },
  };
  return `scenario=json:${Buffer.from(JSON.stringify(s)).toString('base64url')}&speed=4`;
};
/** The same late game with something in your Trash. */
const withTrash = () => {
  const s = structuredClone(SCENARIOS['late']!);
  s.p1.trash = ['OP17-046', 'OP17-052'];
  return `scenario=json:${Buffer.from(JSON.stringify(s)).toString('base64url')}&seed=7&speed=step`;
};

async function watch(page: Page, size: { width: number; height: number }) {
  await page.setViewportSize(size);
  await page.addInitScript(() => window.localStorage.setItem('optcg.playmat.v1', 'on'));
  await serveArt(page);
  await page.goto(WATCH);
  await expect(page.locator('.mat-plate')).toHaveCount(1, { timeout: 30_000 });
  await page.locator('.mat-plate #next-btn').tap();
  await expect(page.getByTestId('watch-list').locator('li')).not.toHaveCount(0, {
    timeout: 30_000,
  });
  await page.getByRole('button', { name: 'Reasons', exact: true }).tap();
  await expect(drawer(page)).toBeVisible();
}

/** Controls that a finger cannot reach, each scrolled to first. */
const unreachable = (area: Locator) =>
  area.evaluate((el) =>
    [...el.querySelectorAll<HTMLElement>('button, textarea, input')]
      .filter((b) => b.checkVisibility({ visibilityProperty: true }))
      .filter((b) => {
        b.scrollIntoView({ block: 'nearest' });
        const r = b.getBoundingClientRect();
        return [r.top + 2, r.top + r.height / 2, r.bottom - 2].some(
          (y) => !b.contains(document.elementFromPoint(r.left + r.width / 2, y)),
        );
      })
      .map((b) => b.textContent || b.tagName),
  );

for (const [name, size] of BOTH) {
  /** Opens the menu over `what`: every line is on top, and Settings, opened from it, is too. */
  const menuIsUsable = async (page: Page, what: Locator) => {
    await expect(what).toBeVisible();
    await page.locator('.mat-menu').tap();
    await expect(menu(page)).toBeVisible();
    expect(inside(await box(menu(page)), { x: 0, y: 0, ...size })).toBe(true);
    expect(await unreachable(menu(page))).toEqual([]);
    await menu(page).getByRole('menuitem', { name: 'Settings…' }).tap();
    const dialog = page.getByRole('dialog', { name: 'Settings' });
    const close = dialog.getByRole('button', { name: /Close/ }).first();
    await expect(close).toBeVisible();
    expect(
      await close.evaluate((b) => {
        const r = b.getBoundingClientRect();
        return b.contains(document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2));
      }),
    ).toBe(true);
    await close.tap();
    await expect(dialog).toHaveCount(0);
  };

  test(`${name}: the menu is over a bottom sheet`, async ({ page }) => {
    await matGame(page, search(), size);
    await page.locator('[data-zone="hand"][data-card="OP17-089"]').tap();
    await page.getByRole('menuitem', { name: /^Play/ }).tap();
    if ((await nextDecision(page)) === 'optional') await page.locator('#use-btn').tap();
    const sheet = page.locator('#decision.sheet');
    await menuIsUsable(page, sheet);
    await expect(sheet).toBeVisible();
  });

  test(`${name}: the menu is over a floating prompt, then over the result`, async ({ page }) => {
    await matGame(page, LATE, size);
    await page.locator(MY_LEADER).tap();
    await chooseAttack(page);
    await page.locator('[data-zone="opp-row"].bc-leader').tap();
    await menuIsUsable(page, page.locator('#decision.floating #confirm-attack'));
    await page.locator('.mat-menu').tap();
    await menu(page).getByRole('menuitem', { name: 'Concede…' }).tap();
    await page
      .getByRole('dialog', { name: 'Concede this game?' })
      .getByRole('button', { name: /^Concede/ })
      .tap();
    await menuIsUsable(page, page.locator('#decision.floating[data-kind="over"]'));
  });

  test(`${name}: the menu is over a pinned preview, and opens once the Trash viewer is put away`, async ({
    page,
  }) => {
    await matGame(page, withTrash(), size);
    await page.locator('[data-zone="hand"].bc').first().focus();
    await page.keyboard.press('i');
    await menuIsUsable(page, page.locator('.dock.pinned'));
    await page.locator('.dock-close').tap();
    await page.locator('[data-zid="trash"]').tap();
    await expect(page.locator('.trash-viewer')).toBeVisible();
    // It holds the taps: one on the menu's button closes it, and the two are never open together.
    const b = await box(page.locator('.mat-menu'));
    await page.touchscreen.tap(b.x + b.width / 2, b.y + b.height / 2);
    await expect(page.locator('.trash-viewer')).toHaveCount(0);
    await expect(menu(page)).toHaveCount(0);
    await menuIsUsable(page, page.locator('.mat-menu'));
  });

  test(`${name}: the menu is over the Reasons drawer`, async ({ page }) => {
    await watch(page, size);
    await menuIsUsable(page, drawer(page));
    await expect(drawer(page)).toBeVisible();
  });

  test(`${name}: the drawer is one page that scrolls, with a note open too`, async ({ page }) => {
    await watch(page, size);
    /** What scrolls, or would: the drawer's page, and in it only the list of decisions. */
    const areas = () =>
      drawer(page).evaluate((d) =>
        [...d.querySelectorAll('*')]
          .filter((e) => !e.matches('textarea'))
          .filter((e) => {
            const s = getComputedStyle(e);
            return (
              /auto|scroll/.test(s.overflowY) &&
              (e.scrollHeight > e.clientHeight + 1 || e.matches('.watch, .rail-sec-body'))
            );
          })
          .map((e) => e.className),
      );
    const sound = async () => {
      expect((await areas()).filter((c) => c !== 'watch-list')).toEqual(
        // (Upright it may all fit.)
        (await areas()).includes('study-rail') ? ['study-rail'] : [],
      );
      expect(await unreachable(drawer(page))).toEqual([]);
      // The page has no strip of its own to minimize: ✕ closes it.
      await expect(drawer(page).locator('.sec-btn')).toHaveCount(0);
    };
    await sound();
    await page.getByTestId('watch-flag').tap();
    await expect(page.getByTestId('watch-note')).toBeVisible();
    await sound();
  });

  test(`${name}: the hidden log stays for screen readers while a decision is asked`, async ({
    page,
  }) => {
    const log = page.getByRole('log', { name: 'Game log', includeHidden: false });
    const there = async () => {
      // (In the accessibility tree, with its lines, and silent: the announcer speaks.)
      await expect(log).toHaveCount(1);
      await expect(log).toHaveAttribute('aria-live', 'off');
      expect((await box(log)).height).toBeGreaterThan(100);
      await expect(page.locator('.mat-rail')).toContainText('Event log');
    };
    await matGame(page, 'scenario=defend&speed=4', size);
    expect(await nextDecision(page)).toBe('main');
    await page.locator(MY_LEADER).tap();
    await chooseAttack(page);
    await page.locator('[data-zone="opp-row"].bc-leader').tap();
    await expect(page.locator('#confirm-attack')).toBeVisible();
    await there();
    await page.locator('#confirm-attack').tap();
    expect(await nextDecision(page)).toBe('block');
    await there();
    await expect(log.locator('.log-row')).not.toHaveCount(0);

    await matGame(page, search(), size);
    await page.locator('[data-zone="hand"][data-card="OP17-089"]').tap();
    await page.getByRole('menuitem', { name: /^Play/ }).tap();
    if ((await nextDecision(page)) === 'optional') await page.locator('#use-btn').tap();
    await expect(page.locator('#decision.sheet[data-kind="choose"]')).toBeVisible();
    await there();
  });

  test(`${name}: the menu does not list the side panel's sections`, async ({ page }) => {
    await matGame(page, LATE, size);
    await page.locator('.mat-menu').tap();
    await expect(menu(page).getByRole('menuitem', { name: 'Concede…' })).toBeVisible();
    await expect(shows(page)).toHaveCount(0);
    // The same game with its side panel has them.
    await page.keyboard.press('Escape');
    await setMode(page, false);
    await expect(page.locator('.mat-plate')).toHaveCount(0);
    await page.getByRole('button', { name: 'Game menu' }).tap();
    await expect(shows(page)).toHaveText([/Card details/, /Event log/, /Coach/]);
  });
}

for (const mode of ['off', 'min'])
  test(`sections set to "${mode}" in the side panel change nothing on the mat`, async ({
    page,
  }) => {
    const stored = JSON.stringify({
      details: mode,
      log: mode,
      coach: 'off',
      main: 'min',
    });
    await matGame(page, LATE, SIDEWAYS, { 'optcg.rail.v1': stored });
    // The hidden log is there for screen readers, and has no buttons for a panel that is not there.
    await expect(page.locator('.mat-rail .log-list')).toHaveCount(1);
    await expect(page.locator('.mat-rail .log-list')).not.toHaveAttribute('hidden');
    await expect(page.locator('.sec-btn')).toHaveCount(0);
    await page.locator(MY_LEADER).focus();
    await page.keyboard.press('i');
    await expect(page.locator('.dock.pinned .dock-text')).toBeVisible();
    await expect(page.locator('.dock.pinned .dock-art')).toBeVisible();
    await expect(page.locator('.sec-btn')).toHaveCount(0);
    expect(await page.evaluate(() => window.localStorage.getItem('optcg.rail.v1'))).toBe(stored);
  });

test('Watch minimized in the side panel is whole in the drawer', async ({ page }) => {
  await page.addInitScript(() => window.localStorage.setItem('optcg.rail.v1', '{"main":"min"}'));
  await watch(page, SIDEWAYS);
  await expect(page.getByTestId('watch-panel')).toBeVisible();
  await setMode(page, false);
  await expect(page.locator('.mat-plate')).toHaveCount(0);
  await expect(page.getByTestId('watch-panel')).toBeHidden();
  await expect(page.getByRole('button', { name: 'Open the side panel' })).toBeVisible();
});

test('the mat arriving takes the focus from a section’s button', async ({ page }) => {
  await matGame(page, LATE);
  await setMode(page, false);
  const button = page.getByRole('button', { name: 'Minimize the event log' });
  await button.focus();
  await setMode(page, true);
  await expect(page.locator('.mat-plate')).toHaveCount(1);
  await expect(button).toHaveCount(0);
  await expect
    .poll(() => page.evaluate(() => document.activeElement?.closest('.play') !== null))
    .toBe(true);
});
