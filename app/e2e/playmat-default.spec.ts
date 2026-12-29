/**
 * Playmat mode for a player who never touched its switch, on a touch tablet and on a desktop with a
 * mouse: games open on the mat, Settings says On, Off lasts, and a review keeps its side panel. (Every
 * other spec stores the mode; playwright.config.ts stores Off.)
 */
import { expect, test, type Page } from '@playwright/test';
import { serveArt, startGame } from './game-support.ts';
import { load, planted, status } from './review-m8-support.ts';
import { box, SIDEWAYS } from './support/mat.ts';

const LATE = 'scenario=late&seed=7&speed=step';
const KEY = 'optcg.playmat.v1';

test.use({
  isMobile: true,
  hasTouch: true,
  viewport: SIDEWAYS,
  screen: SIDEWAYS,
  // Nothing stored: what a first visit gets.
  storageState: { cookies: [], origins: [] },
});

test.beforeEach(async ({ page }, info) => {
  test.skip(info.project.name !== '720p', 'sets its own size: one run is enough');
  await page.addInitScript(() => window.localStorage.setItem('optcg.intro.v1', 'off'));
});

const stored = (page: Page) => page.evaluate((k) => window.localStorage.getItem(k), KEY);

/**
 * Waits until the mat's own code (loadMat.ts) is here and the game has drawn again since: a mat that
 * was going to show is on the screen by now.
 */
const matArrived = (page: Page) =>
  expect
    .poll(() =>
      page.evaluate(async () => {
        const [code, style] = ['js', 'css'].map((ext) =>
          performance
            .getEntriesByType('resource')
            .find((r) => new RegExp(`/MatBar-[^/]*\\.${ext}$`).test(r.name)),
        );
        if (!code || !style) return false;
        // (The same module, not a second copy: this waits until it has run.)
        await import(code.name);
        for (let i = 0; i < 3; i++) await new Promise((r) => requestAnimationFrame(r));
        return true;
      }),
    )
    .toBe(true);

/** The mat's own code has been asked for. */
const matAsked = (page: Page) =>
  page.evaluate(() =>
    performance.getEntriesByType('resource').some((r) => /\/MatBar-/.test(r.name)),
  );

test('a first visit never shows the side panel before the mat', async ({ page }) => {
  // Every frame from the first: what the board's page has on it.
  await page.addInitScript(() => {
    const seen: string[] = [];
    Object.assign(window, { seen });
    const look = () => {
      const now = document.querySelector('.mat-bar')
        ? 'mat'
        : document.querySelector('.rail')
          ? 'side panel'
          : 'neither';
      if (seen.at(-1) !== now) seen.push(now);
      requestAnimationFrame(look);
    };
    requestAnimationFrame(look);
  });
  await startGame(page, LATE);
  await expect(page.locator('.mat-bar')).toHaveCount(1);
  const seen = await page.evaluate(() => (window as unknown as { seen: string[] }).seen);
  // (A quick load has the mat in its very first frame, with nothing before it.)
  expect(seen).not.toContain('side panel');
  expect(seen.at(-1)).toBe('mat');
});

test('a game opens on the mat; Settings says On; Off there lasts', async ({ page }) => {
  await startGame(page, LATE);
  // Not waited for: once its code is here, the mat is. (The checks below that it is absent rest on it.)
  await matArrived(page);
  expect(await page.locator('.mat-bar').count()).toBe(1);
  await expect(page.locator('.mat-bar').getByTestId('end-turn')).toBeVisible();
  const rail = await box(page.locator('.rail'));
  expect(Math.max(rail.width, rail.height)).toBeLessThanOrEqual(1);
  expect(await box(page.locator('.board'))).toMatchObject(SIDEWAYS);
  expect(await stored(page)).toBeNull();

  const mode = page.getByRole('group', { name: 'Playmat mode' });
  await page.goto('./settings');
  await expect(mode.getByLabel('On')).toBeChecked();
  expect(await stored(page)).toBeNull();
  await mode.getByLabel('Off').tap();
  await expect(mode.getByLabel('Off')).toBeChecked();
  await page.reload();
  await expect(mode.getByLabel('Off')).toBeChecked();
  expect(await stored(page)).toBe('off');

  await startGame(page, LATE);
  await expect(page.locator('.rail #endturn-btn')).toBeVisible();
  // Nothing asks for the mat's code until the menu, with its switch, opens.
  await page.getByRole('button', { name: 'Game menu' }).tap();
  await expect(page.getByRole('switch', { name: 'Playmat mode' })).not.toBeChecked();
  await matArrived(page);
  expect(await page.locator('.mat-bar').count()).toBe(0);
});

const PANEL: [string, (page: Page) => Promise<void>][] = [
  [
    'Study',
    async (page) => {
      const g = planted()['missed-lethal']!;
      await load(page, [g], `./reviews/${g.id}`);
      await expect(status(page)).toContainText(/\d flags?/, { timeout: 45_000 });
      const flags = page.getByRole('listbox', { name: /^Flags/ });
      await flags.getByRole('option').first().tap();
      await flags.focus();
      await page.keyboard.press('Enter');
      await expect(page.getByTestId('study-rail')).toBeVisible();
    },
  ],
];
for (const [name, open] of PANEL)
  test(`${name} keeps its side panel, and does not offer the switch`, async ({ page }) => {
    test.setTimeout(120_000);
    await serveArt(page);
    await open(page);
    await expect(page.getByRole('application', { name: /^Game board/ })).toBeVisible();
    const rail = page.locator('.rail');
    await expect(rail).not.toHaveClass(/mat-rail/);
    expect((await box(rail)).width).toBeGreaterThan(200);
    expect(await page.locator('.mat-bar').count()).toBe(0);
    // It was the screen that kept the panel, not the mode being off.
    expect(await stored(page)).toBeNull();
    await page.getByRole('button', { name: 'Game menu' }).tap();
    await expect(page.locator('.game-menu')).toBeVisible();
    await expect(page.getByRole('switch', { name: 'Playmat mode' })).toHaveCount(0);
    // The mat cannot show here, so its code is not fetched.
    expect(await matAsked(page)).toBe(false);
    await page.goto('./settings');
    await expect(page.getByRole('group', { name: 'Playmat mode' }).getByLabel('On')).toBeChecked();
  });

const LESSONS: typeof PANEL = [
  [
    'the tutorial',
    async (page) => {
      await page.goto('./tutorial?restart=1');
      await expect(page.getByTestId('tutorial-card')).toBeVisible({ timeout: 30_000 });
    },
  ],
  [
    'a drill',
    async (page) => {
      await page.goto('./drills/lethal/run?source=bank&count=5&sid=e2e-mat');
      await expect(page.getByTestId('drill-slot')).toBeVisible({ timeout: 30_000 });
    },
  ],
  [
    'a line',
    async (page) => {
      await page.goto('./train/franky-base');
      await page.locator('a[href*="/lines/"]').first().tap();
      await expect(page.getByTestId('line-card')).toBeVisible({ timeout: 30_000 });
    },
  ],
  [
    'Show me',
    async (page) => {
      await page.goto('./rules/battle-tie/show');
      await expect(page.getByTestId('show-card')).toBeVisible({ timeout: 30_000 });
    },
  ],
  [
    'a lesson',
    async (page) => {
      await page.goto('./learn/L04/play');
      await expect(page.getByTestId('scene-card')).toBeVisible({ timeout: 30_000 });
    },
  ],
];
// (Owner, 2026-12-27: training is played on the mat, whatever the mode says for games.)
for (const mode of ['on', 'off'])
  for (const [name, open] of LESSONS)
    test(`${name} is on the mat with its guide, playmat mode ${mode}`, async ({ page }) => {
      await serveArt(page);
      await page.addInitScript((m) => window.localStorage.setItem('optcg.playmat.v1', m), mode);
      await open(page);
      await expect(page.locator('.mat-bar')).toHaveCount(1);
      await expect(page.locator('.guide')).toBeVisible();
      await page.getByRole('button', { name: 'Game menu' }).tap();
      await expect(page.locator('.game-menu')).toBeVisible();
      await expect(page.getByRole('switch', { name: 'Playmat mode' })).toHaveCount(0);
      expect(await stored(page)).toBe(mode);
    });

test.describe('an iPad mini on its side, under Safari’s bar and its tabs', () => {
  test.use({ viewport: { width: 1133, height: 612 }, screen: { width: 1133, height: 744 } });

  test('the page is laid out a little wider, so the mat fits', async ({ page }) => {
    await startGame(page, 'scenario=late&seed=7');
    await expect(page.locator('.mat-bar')).toHaveCount(1);
    expect(await page.evaluate(() => window.innerWidth)).toBe(1201);
    await expect(page.locator('.mat-bar').getByTestId('end-turn')).toBeInViewport();
  });
});

test.describe('a desktop with a mouse', () => {
  const DESKTOP = { width: 1440, height: 900 };
  test.use({ isMobile: false, hasTouch: false, viewport: DESKTOP, screen: DESKTOP });

  test('a game opens on the mat; the menu brings the side panel and the coach, and it lasts', async ({
    page,
  }) => {
    await startGame(page, LATE);
    await expect(page.locator('.mat-bar').getByTestId('end-turn')).toBeVisible();
    expect(await box(page.locator('.board'))).toMatchObject(DESKTOP);
    expect(await stored(page)).toBeNull();

    await page.getByRole('button', { name: 'Game menu' }).click();
    const mode = page.getByRole('switch', { name: 'Playmat mode' });
    await expect(mode).toBeChecked();
    await mode.click();
    await expect(page.locator('.mat-bar')).toHaveCount(0);
    await expect(page.locator('.rail #endturn-btn')).toBeVisible();
    await expect(page.locator('.rail [aria-label="Coach"]')).toBeVisible();
    expect(await stored(page)).toBe('off');

    await startGame(page, LATE);
    await expect(page.locator('.rail #endturn-btn')).toBeVisible();
  });

  test('the note of a first game says where the coach is', async ({ page }) => {
    await page.goto('./play?preset=first');
    const note = page.getByTestId('first-game-note');
    await expect(note).toContainText('turn off Playmat mode');
    await page.evaluate((k) => window.localStorage.setItem(k, 'off'), KEY);
    await page.reload();
    await expect(note).toContainText('Your first full game.');
    await expect(note).not.toContainText('Playmat mode');
  });
});
