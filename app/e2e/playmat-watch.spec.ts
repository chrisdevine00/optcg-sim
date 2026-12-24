/**
 * Watch the AI in playmat mode (src/play/mat/MatWatch.tsx), by touch: the plate plays, pauses and
 * steps; the panel, with the reasons and the notes, opens over the mat. Without the mode, or when it
 * cannot show, Watch is as watch.spec.ts has it.
 */
import { expect, test, type Locator, type Page } from '@playwright/test';
import { serveArt } from './game-support.ts';
import { axe } from './m9-support.ts';
import { load, planted, status as reviewStatus } from './review-m8-support.ts';
import { BOTH, box, hit, inside, SIDEWAYS } from './support/mat.ts';

const GAME =
  './watch?a=training%3Afranky-base&b=training%3Afranky-gp&ta=rookie&tb=rookie&seed=7&start=1';

test.describe.configure({ mode: 'parallel' });
test.use({ hasTouch: true, isMobile: true });
test.beforeEach(({ page: _page }, info) => {
  test.skip(info.project.name !== '720p', 'sets its own sizes: one run is enough');
});

const plate = (page: Page) => page.locator('.mat-plate');
const next = (page: Page) => plate(page).locator('#next-btn');
const play = (page: Page) => plate(page).locator('#play-btn');
const pause = (page: Page) => plate(page).locator('#pause-btn');
const last = (page: Page) => page.getByTestId('mat-last');
const reasons = (page: Page) => page.getByRole('button', { name: 'Reasons', exact: true });
/** (Closed, it is still in the page, but nobody can reach it.) */
const drawer = (page: Page) => page.getByRole('dialog', { name: 'Reasons and notes' });
const close = (page: Page) => drawer(page).getByRole('button', { name: /^Close/ });
const rows = (page: Page) => page.getByTestId('watch-list').locator('li');
const status = (page: Page) => page.getByTestId('watch-status');
const note = (page: Page) => page.getByTestId('watch-note');
const result = (page: Page) => page.locator('#decision.floating[data-kind="over"]');
const STOPPED = 'Stopped before the next move.';

async function open(page: Page, size: { width: number; height: number }, mat = true) {
  await page.setViewportSize(size);
  // Stored either way: a tablet's default is the mat.
  await page.addInitScript(
    (v) => window.localStorage.setItem('optcg.playmat.v1', v),
    mat ? 'on' : 'off',
  );
  await serveArt(page);
  await page.goto(GAME);
  await expect(page.getByRole('application', { name: /^Game board/ })).toBeVisible({
    timeout: 30_000,
  });
  await expect(plate(page)).toHaveCount(mat ? 1 : 0);
}
/** One move, and the game has stopped again. */
async function step(page: Page) {
  const had = await rows(page).count();
  await expect(next(page)).toBeEnabled({ timeout: 30_000 });
  await next(page).tap();
  await expect.poll(() => rows(page).count(), { timeout: 30_000 }).toBeGreaterThan(had);
  await expect(status(page)).toHaveText(STOPPED, { timeout: 30_000 });
}
async function openDrawer(page: Page) {
  await reasons(page).tap();
  await expect(drawer(page)).toBeVisible();
}
async function skipToEnd(page: Page) {
  await openDrawer(page);
  await drawer(page)
    .getByRole('button', { name: /^Skip to the end/ })
    .tap();
  await expect(result(page)).toBeVisible({ timeout: 90_000 });
}

/** Every control but the cards: a finger's size, in sight, there once; and nothing over the plate. */
async function sound(page: Page) {
  await expect
    .poll(() =>
      page.evaluate(() => {
        const wrong: string[] = [];
        const names = new Map<string, number>();
        const live = [
          ...document.querySelectorAll<HTMLElement>(
            '.play :is(button, textarea, label:has(input))',
          ),
        ].filter(
          (b) =>
            !b.closest('[inert], .sr-only') &&
            // The cards, and what can be read by keyboard but does nothing when pressed.
            !b.matches('.bc, .oppid, .opphand, .mid-turn, .dl.given') &&
            b.checkVisibility({ visibilityProperty: true, opacityProperty: true }) &&
            getComputedStyle(b).clipPath === 'none',
        );
        for (const b of live) {
          const name = b.getAttribute('aria-label') ?? b.textContent!.trim();
          if (!b.closest('.watch-list, .board')) names.set(name, (names.get(name) ?? 0) + 1);
          const r = b.getBoundingClientRect();
          // (The last move's row may be lower: what is over it counts with it.)
          const more = parseFloat(getComputedStyle(b, '::after').top) || 0;
          if (r.width < 43.5 || r.height - Math.min(0, more) < 43.5)
            wrong.push(`${name}: ${Math.round(r.width)} x ${Math.round(r.height)}`);
          // In a list that scrolls only what is in view can be under a finger.
          const at = document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2);
          // (The open drawer covers part of the board.)
          if (!b.closest('.study-rail, .board') && !b.contains(at)) wrong.push(`${name}: covered`);
        }
        for (const [n, k] of names) if (k > 1) wrong.push(`${n}: ${k} times`);
        const ids = [...document.querySelectorAll('[id]')].map((e) => e.id);
        if (new Set(ids).size !== ids.length) wrong.push('an id twice');
        for (const p of document.querySelectorAll('.mat-last, .mat-btn, .mid-turn')) {
          const r = p.getBoundingClientRect();
          for (const x of [r.x + 3, r.x + r.width / 2, r.right - 3]) {
            const at = document.elementFromPoint(x, r.y + r.height / 2);
            // (Upright, the last move's row takes the taps on the turn over it.)
            const own = p.contains(at) || (p.matches('.mid-turn') && at?.closest('.mat-last'));
            if (!own) wrong.push(`over ${p.className}: ${at?.className}`);
          }
        }
        return wrong;
      }),
    )
    .toEqual([]);
}

for (const [name, size] of BOTH) {
  test(`${name}: opens stopped with no rail; Next move plays one move and says why`, async ({
    page,
  }) => {
    await open(page, size);
    expect(await box(page.locator('.board'))).toMatchObject(size);
    await expect(page.getByTestId('watch-panel')).toBeHidden();
    await expect(drawer(page)).toHaveCount(0);
    await expect(last(page)).toContainText('No moves yet');
    await expect(play(page)).toBeEnabled();
    await expect(page.locator('#endturn-btn, #rewind-btn')).toHaveCount(0);
    await sound(page);
    await page.waitForTimeout(800);
    await expect(rows(page)).toHaveCount(0);

    await step(page);
    const count = await rows(page).count();
    await page.waitForTimeout(1500);
    await expect(rows(page)).toHaveCount(count);
    // The side by its own name, the move, and its reason.
    const claim = (await page.locator('.watch-claim').textContent())!;
    expect(claim.length).toBeGreaterThan(0);
    await expect(last(page)).toContainText(/Franky \([AB]\): /);
    await expect(last(page)).toContainText(claim);
    // Each has its part of the row.
    const row = await box(page.locator('.mat-last-row'));
    for (const part of ['.mat-move', '.mat-why']) {
      const b = await box(last(page).locator(part));
      expect(inside(b, row)).toBe(true);
      expect(b.width).toBeGreaterThan(100);
    }
    await expect(page.locator('.mid-turn .turn-plate')).toHaveText(/^Franky \([AB]\)’s turn$/);
    await sound(page);
  });

  test(`${name}: two quick taps on Next move are at most two moves, and press nothing else`, async ({
    page,
  }) => {
    await open(page, size);
    await step(page);
    const b = await box(next(page));
    const at = [b.x + b.width / 2, b.y + b.height / 2] as const;
    await page.touchscreen.tap(...at);
    await page.touchscreen.tap(...at);
    await expect(play(page)).toBeVisible();
    await expect(pause(page)).toHaveCount(0);
    await expect(status(page)).toHaveText(STOPPED, { timeout: 30_000 });
    await expect(play(page)).toBeVisible();
    await expect(page.getByRole('dialog')).toHaveCount(0);
  });

  test(`${name}: Play, Pause, and on from there`, async ({ page }) => {
    await open(page, size);
    await play(page).tap();
    await expect(pause(page)).toContainText('playing at 0.5×');
    await expect(play(page)).toHaveCount(0);
    await expect(next(page)).toHaveCount(0);
    await sound(page);
    await expect(rows(page)).not.toHaveCount(0, { timeout: 30_000 });
    // Twice: the second one is where Next move now is, and does not press it.
    const b = await box(pause(page));
    await page.touchscreen.tap(b.x + b.width / 2, b.y + b.height / 2);
    await page.touchscreen.tap(b.x + b.width / 2, b.y + b.height / 2);
    await expect(next(page)).toBeVisible();
    await expect(status(page)).toHaveText('Paused.');
    await page.waitForTimeout(1000);
    await expect(status(page)).toHaveText('Paused.');
    await step(page);
    await play(page).tap();
    await expect(pause(page)).toBeVisible();
    // The keys, as before.
    await page.keyboard.press('k');
    await expect(status(page)).toHaveText('Paused.');
    await page.keyboard.press('.');
    await expect(status(page)).toHaveText(STOPPED, { timeout: 30_000 });
    await page.keyboard.press('s');
    await expect(result(page)).toBeVisible({ timeout: 90_000 });
  });

  test(`${name}: the drawer has the reason, and keeps in step with Next move`, async ({
    page,
  }, info) => {
    await open(page, size);
    await step(page);
    await openDrawer(page);
    await expect(close(page)).toBeFocused();
    await sound(page);
    const d = await box(page.locator('.mat-drawer'));
    expect(d.width).toBeLessThanOrEqual(380);
    expect(inside(d, { x: 0, y: 0, ...size })).toBe(true);
    for (const p of await page.locator('.mat-last-row, .mat-btn, .mid-turn').all())
      expect(hit(d, await box(p))).toBe(false);
    // The reason is in sight without scrolling.
    const claim = drawer(page).locator('.watch-claim');
    expect(inside(await box(claim), d)).toBe(true);
    await expect(last(page)).toContainText((await claim.textContent())!);
    if (name === 'sideways') await axe(page, info, 'watch-mat-drawer');

    for (let i = 0; i < 3; i++) {
      await step(page);
      await expect(drawer(page)).toBeVisible();
      if (await claim.count()) await expect(last(page)).toContainText((await claim.textContent())!);
      // (The list follows the newest decision; the reason stays where it is.)
      expect(inside(await box(drawer(page).locator('.watch-move')), d)).toBe(true);
    }
    // The pace is chosen here; the plate plays at it.
    await drawer(page).getByRole('radio', { name: '2×' }).tap();
    await expect(next(page)).toBeVisible();
    await play(page).tap();
    await expect(pause(page)).toContainText('playing at 2×');
    await sound(page);
  });

  test(`${name}: closing keeps the note, the picked decision and the place in the list`, async ({
    page,
  }) => {
    await open(page, size);
    for (let i = 0; i < 8; i++) await step(page);
    await openDrawer(page);
    await rows(page).nth(1).locator('button').tap();
    await expect(drawer(page).getByText('Decision you picked')).toBeVisible();
    await page.getByTestId('watch-flag').tap();
    await expect(status(page)).toHaveText('Paused.');
    // The note opens in sight, not under the panel's edge.
    await expect
      .poll(async () => inside(await box(note(page)), await box(drawer(page))))
      .toBe(true);
    await note(page).tap();
    await page.keyboard.type('Keep the block');
    // Above the middle of the screen, where the on-screen keyboard does not reach, and no zoom.
    const field = await box(note(page));
    expect(field.y + field.height).toBeLessThan(size.height * 0.55);
    expect(
      await note(page).evaluate((e) => parseFloat(getComputedStyle(e).fontSize)),
    ).toBeGreaterThanOrEqual(16);
    await sound(page);
    const scroll = () =>
      page
        .locator('.study-rail, .watch-list')
        .evaluateAll((all) => all.map((e) => Math.round(e.scrollTop)));
    await page.getByTestId('watch-list').evaluate((e) => (e.scrollTop = 30));
    const was = await scroll();
    expect(was[1]).toBe(30);

    // Escape from the field, a tap on the mat, the ✕, and the last move's row.
    const shut = async () => {
      await expect(drawer(page)).toHaveCount(0);
      await expect(page.getByTestId('watch-panel')).toBeHidden();
      expect(
        await page.evaluate(() => !!document.activeElement?.closest('.mat-drawer, .watch')),
      ).toBe(false);
    };
    const back = async (button: Locator) => {
      await button.tap();
      await expect(drawer(page)).toBeVisible();
      await expect(note(page)).toHaveValue('Keep the block');
      await expect(drawer(page).getByText('Decision you picked')).toBeVisible();
      expect(await scroll()).toEqual(was);
    };
    await page.keyboard.press('Escape');
    await shut();
    await expect(reasons(page)).toBeFocused();
    await back(last(page));
    const mine = await box(page.locator('[data-zone="my-row"].bc-leader'));
    await page.touchscreen.tap(mine.x + mine.width / 2, mine.y + mine.height / 2);
    await shut();
    await expect(page.locator('.dock')).toHaveCount(0);
    await back(reasons(page));
    await close(page).tap();
    await shut();
    await back(reasons(page));
    await last(page).tap();
    await shut();
    // Its text was saved with the flag, and the game goes on from the plate.
    await expect(page.getByTestId('watch-copy')).toContainText('1 flagged');
    await step(page);
  });

  test(`${name}: Skip to the end reaches the result, and each way on works`, async ({ page }) => {
    test.setTimeout(240_000);
    await open(page, size);
    await skipToEnd(page);
    await expect(drawer(page)).toHaveCount(0);
    await expect(play(page)).toHaveCount(0);
    await expect(next(page)).toBeDisabled();
    await expect(next(page)).toContainText('the game is over');
    const p = await box(result(page));
    expect(Math.abs(p.x + p.width / 2 - size.width / 2)).toBeLessThan(20);
    await expect(result(page)).toContainText(/Franky \([AB]\) wins|Draw/);
    await expect(result(page).locator('button')).toHaveText([
      'Change decks',
      'Home',
      'New game, new seed',
      /^Watch it again/,
    ]);
    await sound(page);
    // The reasons can still be read: then the drawer has the ways on, once.
    await openDrawer(page);
    await expect(page.getByRole('button', { name: /^Watch it again/ })).toHaveCount(1);
    await sound(page);
    await close(page).tap();

    await result(page)
      .getByRole('button', { name: /^Watch it again/ })
      .tap();
    await expect(result(page)).toHaveCount(0, { timeout: 30_000 });
    await expect(last(page)).toContainText('No moves yet');
    await expect(page).toHaveURL(/seed=7\b/);

    await skipToEnd(page);
    await result(page).getByRole('button', { name: 'New game, new seed' }).tap();
    await expect(result(page)).toHaveCount(0, { timeout: 30_000 });
    await expect(page).not.toHaveURL(/seed=7\b/);
    await expect(next(page)).toBeEnabled({ timeout: 30_000 });

    await skipToEnd(page);
    await result(page).getByRole('button', { name: 'Change decks' }).tap();
    await expect(page.getByRole('heading', { level: 1, name: 'Watch the AI' })).toBeVisible();
  });

  test(`${name}: the other side, with the drawer open`, async ({ page }) => {
    await open(page, size);
    await step(page);
    await openDrawer(page);
    await drawer(page).getByRole('radio', { name: '2×' }).tap();
    const flip = page.getByTestId('watch-flip');
    await expect(flip).toHaveText('Watch from Franky (B)’s side');
    await flip.tap();
    await expect(flip).toHaveText('Watch from Franky (A)’s side');
    await expect(plate(page)).toHaveCount(1);
    await expect(drawer(page)).toBeVisible();
    await expect(page.locator('main.play')).toHaveAttribute('data-me', 'p2');
    // The pace stays, and the focus where the tap was.
    await expect(drawer(page).getByRole('radio', { name: '2×' })).toBeChecked();
    await expect(flip).toBeFocused();
    // Your side's hand is face up, the other's is in the panel.
    await expect(page.locator('[data-zone="hand"].bc').first()).toHaveAttribute('data-card', /\w/);
    await sound(page);
    await step(page);
    await page.keyboard.press('Escape');
    await expect(drawer(page)).toHaveCount(0);
    await openDrawer(page);
  });

  test(`${name}: the menu has what Watch has, and Home does not ask`, async ({ page }) => {
    await open(page, size);
    await step(page);
    const menu = page.locator('.game-menu');
    await page.locator('.mat-menu').tap();
    await expect(menu.getByRole('menuitem')).toHaveText([
      'Event log…',
      'Keyboard shortcuts',
      'Fullscreen',
      'Settings…',
      'New game',
      'Leave the game (Home)',
    ]);
    await expect(menu).not.toContainText('AI speed');
    await menu.getByRole('menuitem', { name: 'Settings…' }).tap();
    await expect(page.getByRole('dialog', { name: 'Settings' })).toBeVisible();
    await page.keyboard.press('Escape');

    // Off and on again: the same game, and the same panel in its two places.
    const count = await rows(page).count();
    await page.locator('.mat-menu').tap();
    await page.getByRole('switch', { name: 'Playmat mode' }).tap();
    await expect(plate(page)).toHaveCount(0);
    await expect(page.getByTestId('watch-panel')).toBeVisible();
    await rows(page).first().locator('button').tap();
    await page.getByRole('button', { name: 'Game menu' }).tap();
    await page.getByRole('switch', { name: 'Playmat mode' }).tap();
    await expect(plate(page)).toHaveCount(1);
    await expect(rows(page)).toHaveCount(count);
    await page.keyboard.press('Escape');
    await openDrawer(page);
    if (count > 1) await expect(drawer(page).getByText('Decision you picked')).toBeVisible();
    await close(page).tap();

    await page.locator('.mat-menu').tap();
    await menu.getByRole('menuitem', { name: 'Leave the game (Home)' }).tap();
    await expect(page.getByRole('heading', { level: 1, name: 'OPTCG Sim' })).toBeVisible();
  });
}

test('Home from the result', async ({ page }) => {
  await open(page, SIDEWAYS);
  await skipToEnd(page);
  await result(page).getByRole('button', { name: 'Home' }).tap();
  await expect(page.getByRole('heading', { level: 1, name: 'OPTCG Sim' })).toBeVisible();
});

test('a window too small for the mat has the panel beside the board', async ({ page }) => {
  await open(page, SIDEWAYS);
  await step(page);
  await openDrawer(page);
  await page.setViewportSize({ width: 1280, height: 600 });
  await expect(plate(page)).toHaveCount(0);
  await expect(page.getByTestId('watch-panel')).toBeVisible();
  await expect(page.getByTestId('watch-next')).toBeEnabled();
  await expect(page.locator('.rail')).not.toHaveAttribute('role', 'dialog');
  const had = await rows(page).count();
  await page.getByTestId('watch-next').tap();
  await expect.poll(() => rows(page).count(), { timeout: 30_000 }).toBeGreaterThan(had);
  await page.setViewportSize(SIDEWAYS);
  await expect(plate(page)).toHaveCount(1);
  await sound(page);
});

test('the drawer takes the focus only when it is opened', async ({ page }) => {
  await open(page, SIDEWAYS);
  await step(page);
  await openDrawer(page);
  await expect(close(page)).toBeFocused();
  const leader = page.locator('[data-zone="my-row"].bc-leader');
  await leader.focus();
  await page.setViewportSize({ width: 1280, height: 600 });
  await expect(plate(page)).toHaveCount(0);
  await page.setViewportSize(SIDEWAYS);
  await expect(drawer(page)).toBeVisible();
  await page.waitForTimeout(300);
  await expect(leader).toBeFocused();
});

test('without the mat, the chosen pace stays as the board turns', async ({ page }) => {
  await open(page, SIDEWAYS, false);
  const pace = page.getByTestId('watch-panel').getByRole('radio', { name: '2×' });
  await pace.tap();
  await page.getByTestId('watch-flip').tap();
  await expect(page.locator('main.play')).toHaveAttribute('data-me', 'p2');
  await expect(pace).toBeChecked();
});

test('the mat’s controls do not load: Watch as it is without the mode', async ({ page }) => {
  await page.route(/\/assets\/MatPlate-[^/]*\.js/, (r) => r.abort());
  await page.addInitScript(() => window.localStorage.setItem('optcg.playmat.v1', 'on'));
  await page.setViewportSize(SIDEWAYS);
  await serveArt(page);
  await page.goto(GAME);
  const panel = page.getByTestId('watch-panel');
  await expect(panel).toBeVisible({ timeout: 30_000 });
  await expect(plate(page)).toHaveCount(0);
  await page.getByTestId('watch-next').tap();
  await expect(rows(page)).not.toHaveCount(0, { timeout: 30_000 });
  await expect(status(page)).toHaveText(STOPPED, { timeout: 30_000 });
  await page.getByRole('button', { name: 'Game menu' }).tap();
  await expect(page.locator('.game-menu')).toContainText('Playmat mode did not load');
});

test('Study keeps its rail with the mode on', async ({ page }) => {
  await page.setViewportSize(SIDEWAYS);
  await page.addInitScript(() => window.localStorage.setItem('optcg.playmat.v1', 'on'));
  const g = planted()['missed-lethal']!;
  await load(page, [g], `./reviews/${g.id}`);
  await expect(reviewStatus(page)).toContainText(/\d flags?/, { timeout: 45_000 });
  const flags = page.getByRole('listbox', { name: /^Flags/ });
  await flags.getByRole('option').first().tap();
  await flags.focus();
  await page.keyboard.press('Enter');
  await expect(page.getByTestId('study-rail')).toBeVisible();
  await page.waitForTimeout(500);
  await expect(plate(page)).toHaveCount(0);
  await expect(page.locator('.rail')).not.toHaveClass(/mat/);
  await page.getByRole('button', { name: 'Game menu' }).tap();
  await expect(page.locator('.game-menu')).toBeVisible();
  await expect(page.getByRole('switch', { name: 'Playmat mode' })).toHaveCount(0);
});
