/**
 * A piece of the game that does not load (the connection dropped, or the app was updated) costs that
 * piece, never the game: the board and End turn stay, and trying again works.
 */
import { expect, test, type Page } from '@playwright/test';
import { startGame } from './game-support.ts';
import { mid, settledBox } from './support/drag.ts';

const LATE = 'scenario=late&seed=7&speed=step';
const TABLET = { width: 1180, height: 820 };

test.beforeEach(({ page: _page }, info) => {
  test.skip(info.project.name !== '720p', 'sets its own sizes: one run is enough');
});

const chunk = (name: string) => new RegExp(`/assets/${name}-[^/]*\\.js`);
const block = (page: Page, name: string) => page.route(chunk(name), (r) => r.abort());
const unblock = (page: Page, name: string) => page.unroute(chunk(name));
const mat = (page: Page) =>
  page.addInitScript(() => {
    // (Once: a test may turn it off and load the page again.)
    if (window.sessionStorage.getItem('mat-set')) return;
    window.sessionStorage.setItem('mat-set', '1');
    window.localStorage.setItem('optcg.playmat.v1', 'on');
  });
/** On the mat's plate, or in the rail's panel. */
const endTurn = (page: Page) =>
  page.locator('.mat-bar, .rail').locator('button:visible', { hasText: 'End turn' });
const menuButton = (page: Page) => page.getByRole('button', { name: 'Game menu' });
const matSwitch = (page: Page) => page.getByRole('switch', { name: 'Playmat mode' });
/** The same game is still there to play. */
const playing = async (page: Page) => {
  await expect(page.getByRole('application', { name: /^Game board/ })).toBeVisible();
  await expect(endTurn(page)).toBeInViewport();
};

test('Settings over the game: says so, tries again, and closes', async ({ page }) => {
  await page.setViewportSize(TABLET);
  await mat(page);
  await block(page, 'SettingsRoute');
  await startGame(page, LATE);
  await expect(page.locator('.mat-bar')).toHaveCount(1);
  const sheet = page.getByRole('dialog', { name: 'Settings' });
  const open = async () => {
    await menuButton(page).click();
    await page.getByRole('menuitem', { name: 'Settings…' }).click();
    await expect(sheet).toContainText('Settings did not load');
  };
  await open();
  await playing(page);
  // Still blocked: it says so again.
  await sheet.getByRole('button', { name: 'Try again' }).click();
  await expect(sheet.getByRole('button', { name: 'Try again' })).toBeVisible();
  await sheet.getByRole('button', { name: 'Close', exact: true }).click();
  await expect(sheet).toHaveCount(0);
  await expect(menuButton(page)).toBeFocused();
  await playing(page);
  await open();
  await unblock(page, 'SettingsRoute');
  await sheet.getByRole('button', { name: 'Try again' }).click();
  await expect(sheet.getByRole('heading', { name: 'Look' })).toBeVisible();
  await expect(sheet).not.toContainText('did not load');
  expect(await sheet.evaluate((e) => e.contains(document.activeElement))).toBe(true);
});

test('the dialogs: the menu button says so, and tries again', async ({ page }) => {
  await page.setViewportSize(TABLET);
  await mat(page);
  await block(page, 'Dialogs');
  await startGame(page, LATE);
  await menuButton(page).click();
  const said = page.getByRole('dialog', { name: 'This did not load' });
  await expect(said).toBeVisible();
  await playing(page);
  await page.keyboard.press('Escape');
  await expect(said).toHaveCount(0);
  await expect(menuButton(page)).toBeFocused();
  await menuButton(page).click();
  await expect(said).toBeVisible();
  await unblock(page, 'Dialogs');
  await said.getByRole('button', { name: 'Try again' }).click();
  await expect(page.getByRole('menu', { name: 'Game menu' })).toBeVisible();
  await expect(said).toHaveCount(0);
});

test('the dialogs missing: leaving still asks, and still leaves', async ({ page }) => {
  await block(page, 'Dialogs');
  await startGame(page, LATE);
  const home = page.getByRole('button', { name: 'Leave the game (Home)' });
  await home.click();
  const asks = page.getByRole('dialog', { name: 'Leave this game?' });
  await asks.getByRole('button', { name: 'Keep playing' }).click();
  await expect(asks).toHaveCount(0);
  await playing(page);
  await home.click();
  await asks.getByRole('button', { name: 'Leave game' }).click();
  await expect(page.getByRole('heading', { level: 1, name: 'OPTCG Sim' })).toBeVisible();
});

test('the mat’s controls: the normal layout, never a board without End turn', async ({ page }) => {
  await page.setViewportSize(TABLET);
  await mat(page);
  await block(page, 'MatBar');
  await startGame(page, LATE);
  await playing(page);
  await expect(page.locator('.rail')).toBeInViewport();
  await expect(page.locator('.rail')).not.toHaveClass(/mat-rail/);
  await menuButton(page).click();
  const menu = page.locator('.game-menu');
  await expect(matSwitch(page)).toHaveAttribute('aria-checked', 'true');
  await expect(menu).toContainText('Playmat mode did not load');
  // Off and on is how to try again.
  await matSwitch(page).click();
  await expect(menu).not.toContainText('did not load');
  await matSwitch(page).click();
  await expect(menu).toContainText('Playmat mode did not load');
  await playing(page);
  await matSwitch(page).click();
  await unblock(page, 'MatBar');
  // A retry that works says nothing of a failure (once what was said before has been read out).
  await page.waitForTimeout(3000);
  await page.evaluate(() => {
    const said: string[] = [];
    Object.assign(window, { said });
    new MutationObserver(() =>
      said.push(document.getElementById('announce-polite')!.textContent ?? ''),
    ).observe(document.getElementById('announce-polite')!, {
      subtree: true,
      childList: true,
      characterData: true,
    });
  });
  await matSwitch(page).click();
  await expect(page.locator('.mat-bar')).toHaveCount(1);
  await playing(page);
  await page.waitForTimeout(700);
  expect(
    await page.evaluate(() => (window as unknown as { said: string[] }).said.join('|')),
  ).not.toContain('did not load');
});

test('slow controls: the normal layout until they are here', async ({ page }) => {
  await page.setViewportSize(TABLET);
  await mat(page);
  let go = () => {};
  const held = new Promise<void>((r) => (go = r));
  await page.route(chunk('MatBar'), async (r) => {
    await held;
    await r.continue();
  });
  await startGame(page, LATE);
  await playing(page);
  await expect(page.locator('.mat-bar')).toHaveCount(0);
  // A card being dragged as they arrive is let go: every zone has moved under it.
  const card = mid(await settledBox(page.locator('[data-zone="hand"][data-glyph="play"]').first()));
  await page.mouse.move(card.x, card.y);
  await page.mouse.down();
  await page.mouse.move(card.x, card.y - 150, { steps: 8 });
  await expect(page.locator('.drag-ghost')).toHaveCount(1);
  go();
  await expect(page.locator('.mat-bar')).toHaveCount(1);
  await expect(page.locator('.board[data-dragging]')).toHaveCount(0);
  const hand = await page.locator('[data-zone="hand"].bc').count();
  await page.mouse.up();
  await page.waitForTimeout(300);
  await expect(page.locator('[data-zone="hand"].bc')).toHaveCount(hand);
  await playing(page);
});

test('slow controls: the coach, which the mat has not, is not there to be used until then', async ({
  page,
}) => {
  await page.setViewportSize({ width: 1366, height: 1024 });
  await mat(page);
  let go = () => {};
  const held = new Promise<void>((r) => (go = r));
  await page.route(chunk('MatBar'), async (r) => {
    await held;
    await r.abort();
  });
  await startGame(page, LATE);
  await playing(page);
  const coach = page.getByRole('region', { name: 'Coach', exact: true });
  await expect(coach).toHaveCount(0);
  const said = () =>
    page.evaluate(() => [
      document.getElementById('announce-polite')!.textContent,
      window.localStorage.getItem('optcg.coach.v1'),
    ]);
  const quiet = await said();
  for (const k of ['h', 'l', 'c']) await page.keyboard.press(k);
  await page.waitForTimeout(300);
  expect(await said()).toEqual(quiet);
  // They never come: the normal layout stays, and its coach is back.
  go();
  await expect(coach).toBeVisible();
  await playing(page);
});

test('turned on during a game with the controls blocked, the game goes on', async ({ page }) => {
  await page.setViewportSize(TABLET);
  await block(page, 'MatBar');
  await startGame(page, LATE);
  await menuButton(page).click();
  await matSwitch(page).click();
  await expect(page.locator('.game-menu')).toContainText('Playmat mode did not load');
  await expect(page.locator('#announce-polite')).toContainText('Playmat mode did not load');
  await playing(page);
});

test('the coach’s sections: the panel says so, and tries again', async ({ page }) => {
  await block(page, 'CoachSections');
  await startGame(page, LATE);
  await page.locator('#coach-math').click();
  const coach = page.getByRole('region', { name: 'Coach', exact: true });
  await expect(coach).toContainText('The coach did not load');
  await playing(page);
  await unblock(page, 'CoachSections');
  await coach.getByRole('button', { name: 'Try again' }).click();
  await expect(coach.locator('.coach-body > :not([role="alert"])').first()).toBeVisible();
  await expect(coach).not.toContainText('did not load');
});

test('a window too small for the side panel, and the mat does not load: it says so, and tries again', async ({
  page,
}) => {
  await block(page, 'MatBar');
  await startGame(page, LATE);
  await page.setViewportSize({ width: 700, height: 500 });
  await expect(page.getByRole('heading', { name: 'The board did not load' })).toBeVisible();
  await unblock(page, 'MatBar');
  await page.getByRole('button', { name: 'Try again' }).click();
  await expect(page.locator('.mat-bar').getByTestId('end-turn')).toBeVisible();
  await page.setViewportSize({ width: 1280, height: 720 });
  await playing(page);
});

test('the hands-on table’s bar comes with the game', async ({ page }) => {
  await block(page, 'ChoreBar');
  await page.addInitScript(() =>
    window.localStorage.setItem('optcg.handson.v1', JSON.stringify({ on: true })),
  );
  await startGame(page, 'scenario=late&seed=7&speed=4');
  await page.locator('[data-zone="hand"][data-glyph="play"]').first().click();
  await page.getByRole('menuitem', { name: /Play/ }).click();
  await expect(page.locator('#chore-one')).toBeVisible();
  await expect(page.getByRole('application', { name: /^Game board/ })).toBeVisible();
});

test('what the mouse does to the card detail: without it the detail still shows, and it comes with the next card', async ({
  page,
}) => {
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await mat(page);
  const asked = page.waitForRequest(chunk('dockMoves'));
  await block(page, 'dockMoves');
  await startGame(page, LATE);
  await asked;
  const leader = page.locator('[data-zone="my-row"].bc-leader');
  await leader.hover();
  await expect(page.locator('.dock')).toBeVisible();
  await page.mouse.wheel(0, 60);
  await expect(page.locator('.dock')).toBeVisible();
  await playing(page);

  await unblock(page, 'dockMoves');
  const loaded = page.waitForResponse((r) => chunk('dockMoves').test(r.url()) && r.ok());
  await page.locator('[data-zone="opp-row"].bc-leader').hover();
  await loaded;
  expect(errors).toEqual([]);
});

test('what a hint found: the coach says so, and tries again without a new hint', async ({
  page,
}) => {
  await block(page, 'HintResult');
  await startGame(page, LATE);
  await page.keyboard.press('h');
  const hint = page.locator('.coach-hint');
  await expect(hint).toHaveAttribute('data-hint', 'ready', { timeout: 30_000 });
  await expect(hint).toContainText('The hint did not load');
  await playing(page);
  await unblock(page, 'HintResult');
  await hint.getByRole('button', { name: 'Try again' }).click();
  await expect(hint.getByRole('button', { name: /^Show step \d/ }).first()).toBeVisible();
  await expect(hint).toHaveAttribute('data-hint', 'ready');
  await expect(hint).not.toContainText('did not load');
});
