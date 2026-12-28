/**
 * "Leave this game?": a running game cannot be resumed, so every way out of one asks first, in both
 * layouts. A game that is over, has not been dealt, or has nothing to lose is left at once.
 */
import { expect, test, type Page } from '@playwright/test';
import { nextDecision, serveArt, startGame } from './game-support.ts';
import { box, SIDEWAYS, UPRIGHT } from './support/mat.ts';

const LATE = 'scenario=late&seed=7&speed=step';
const DEALT = 'p1=training%3Afranky-base&p2=OP17-039-rocks%231&speed=4';
const FILLER = 'ST05-007';

test.beforeEach(({ page: _page }, info) => {
  test.skip(info.project.name !== '720p', 'sets its own sizes: one run is enough');
});

const question = (page: Page) => page.getByRole('dialog', { name: 'Leave this game?' });
const stay = (page: Page) => question(page).getByRole('button', { name: 'Keep playing' });
const go = (page: Page) => question(page).getByRole('button', { name: 'Leave game' });
const menuButton = (page: Page) => page.getByRole('button', { name: 'Game menu' });
const board = (page: Page) => page.getByRole('application', { name: /^Game board/ });
const fromMenu = async (page: Page, name: string) => {
  await menuButton(page).click();
  await page.getByRole('menuitem', { name }).click();
};
/** New game, from an address that does not start one by itself (`start=1` does, again). */
const newGame = async (page: Page) => {
  await page.evaluate(() => window.history.replaceState(null, '', window.location.pathname));
  await fromMenu(page, 'New game');
};
/** What the player would lose. */
const game = (page: Page) =>
  page
    .locator('.log-ol, .board [data-handle]')
    .evaluateAll((e) => e.map((x) => x.getAttribute('data-handle') ?? x.textContent));

for (const [name, size] of [
  ['sideways', SIDEWAYS],
  ['upright', UPRIGHT],
  ['rail', null],
] as const) {
  const open = async (page: Page, query: string) => {
    if (size) {
      await page.setViewportSize(size);
      await page.addInitScript(() => window.localStorage.setItem('optcg.playmat.v1', 'on'));
    }
    await startGame(page, query);
    await expect(page.locator('.mat-bar')).toHaveCount(size ? 1 : 0);
  };
  const home = (page: Page) =>
    size
      ? fromMenu(page, 'Leave the game (Home)')
      : page.getByRole('button', { name: 'Leave the game (Home)' }).click();

  test(`${name}: Home and New game ask; staying keeps the game, leaving leaves it`, async ({
    page,
  }) => {
    await open(page, LATE);
    const before = await game(page);
    await home(page);
    await expect(question(page)).toContainText('You can’t come back to it.');
    await expect(stay(page)).toBeFocused();
    if (size)
      for (const b of await question(page).locator('button').all()) {
        const r = await box(b);
        expect(Math.min(r.width, r.height)).toBeGreaterThanOrEqual(44);
      }
    // Escape stays, and gives the focus back.
    await page.keyboard.press('Escape');
    await expect(question(page)).toHaveCount(0);
    await expect(
      size ? menuButton(page) : page.getByRole('button', { name: 'Leave the game (Home)' }),
    ).toBeFocused();
    // Enter stays too: it is the default.
    await newGame(page);
    await expect(stay(page)).toBeFocused();
    await page.keyboard.press('Enter');
    await expect(question(page)).toHaveCount(0);
    await expect(menuButton(page)).toBeFocused();
    expect(await game(page)).toEqual(before);
    await expect(board(page)).toBeVisible();

    await newGame(page);
    await go(page).click();
    await expect(page.getByRole('heading', { level: 1, name: 'New game' })).toBeVisible();
  });

  test(`${name}: Home leaves for Home`, async ({ page }) => {
    await open(page, LATE);
    await home(page);
    await go(page).click();
    await expect(page.getByRole('heading', { level: 1, name: 'OPTCG Sim' })).toBeVisible();
  });

  test(`${name}: once the game is over nothing is asked`, async ({ page }) => {
    await open(page, LATE);
    await fromMenu(page, 'Concede…');
    await page.getByRole('button', { name: 'Concede', exact: true }).click();
    await expect(page.locator('#decision')).toHaveAttribute('data-kind', 'over');
    await newGame(page);
    await expect(page.getByRole('heading', { level: 1, name: 'New game' })).toBeVisible();
    await expect(question(page)).toHaveCount(0);
  });
}

test('hotseat asks', async ({ page }) => {
  await startGame(page, 'scenario=defend&speed=4');
  await nextDecision(page);
  await page.getByRole('button', { name: 'Leave the game (Home)' }).click();
  await expect(question(page)).toBeVisible();
  await stay(page).click();
  await expect(board(page)).toBeVisible();
});

test('before the opening hand is dealt nothing is asked; after it, it is', async ({ page }) => {
  // The first seed that has this player choose who goes first.
  let seed = 1;
  for (; seed < 12; seed++) {
    await startGame(page, `${DEALT}&seed=${seed}`);
    if ((await nextDecision(page)) === 'chooseFirst') break;
  }
  await expect(page.locator('#decision')).toHaveAttribute('data-kind', 'chooseFirst');
  await newGame(page);
  await expect(page.getByRole('heading', { level: 1, name: 'New game' })).toBeVisible();
  await expect(question(page)).toHaveCount(0);

  await startGame(page, `${DEALT}&seed=${seed}`);
  await nextDecision(page);
  await page.locator('#first-btn').click();
  expect(await nextDecision(page)).toBe('mulligan');
  await newGame(page);
  await expect(question(page)).toBeVisible();
});

test('a phone on its side, too low for the board: its way Home asks', async ({ page }) => {
  await startGame(page, LATE);
  const before = await game(page);
  await page.setViewportSize({ width: 660, height: 330 });
  await page.getByRole('button', { name: 'Back to Home' }).click();
  await expect(stay(page)).toBeFocused();
  await stay(page).click();
  await expect(question(page)).toHaveCount(0);
  await page.setViewportSize({ width: 1280, height: 720 });
  await expect(board(page)).toBeVisible();
  expect(await game(page)).toEqual(before);
  await page.setViewportSize({ width: 660, height: 330 });
  await page.getByRole('button', { name: 'Back to Home' }).click();
  await go(page).click();
  await expect(page.getByRole('heading', { level: 1, name: 'OPTCG Sim' })).toBeVisible();
});

test('the game ends while it is asked: the question goes, and the keys work', async ({ page }) => {
  // The opponent's turn, and then the last card of this player's deck is drawn.
  const spec = {
    mode: 'ai',
    seed: 9,
    turn: 4,
    activePlayer: 'p2',
    firstPlayer: 'p1',
    p1: { leader: 'OP17-058', life: Array(3).fill(FILLER), hand: [], deck: [FILLER] },
    p2: {
      leader: 'ST04-001',
      life: [FILLER],
      hand: [],
      costArea: { active: 4, rested: 0 },
      deck: Array(10).fill('OP01-012'),
    },
  };
  const json = Buffer.from(JSON.stringify(spec)).toString('base64url');
  // The opponent cannot think, so the game cannot end, before the question is there.
  let think = () => {};
  const asked = new Promise<void>((r) => (think = r));
  await page.route(/\/ai-worker[^/]*\.js$/, async (route) => {
    await asked;
    await route.continue();
  });
  await startGame(page, `scenario=json:${json}&speed=0.5`);
  await page.getByRole('button', { name: 'Leave the game (Home)' }).click();
  await expect(question(page)).toBeVisible();
  think();
  await expect(page.locator('#decision')).toHaveAttribute('data-kind', 'over', {
    timeout: 30_000,
  });
  await expect(question(page)).toHaveCount(0);
  await page.keyboard.press('?');
  await expect(page.getByRole('dialog', { name: 'Keyboard shortcuts' })).toBeVisible();
  await page.keyboard.press('Escape');
  await page.getByRole('button', { name: 'Leave the game (Home)' }).click();
  await expect(page.getByRole('heading', { level: 1, name: 'OPTCG Sim' })).toBeVisible();
});

test('watching and the tutorial have nothing to lose: no question', async ({ page }) => {
  await serveArt(page);
  await page.goto(
    './watch?a=training%3Afranky-base&b=training%3Afranky-gp&ta=rookie&tb=rookie&seed=7&start=1',
  );
  await expect(page.getByTestId('watch-panel')).toBeVisible({ timeout: 30_000 });
  await page.getByRole('button', { name: 'Leave the game (Home)' }).click();
  await expect(page.getByRole('heading', { level: 1, name: 'OPTCG Sim' })).toBeVisible();
  await page.goto('./tutorial?restart=1');
  await expect(page.getByTestId('tutorial-card')).toBeVisible({ timeout: 20_000 });
  await page.getByRole('button', { name: 'Leave tutorial' }).click();
  await expect(page.getByRole('heading', { level: 1, name: 'OPTCG Sim' })).toBeVisible();
});
