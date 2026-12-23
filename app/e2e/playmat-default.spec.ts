/**
 * Playmat mode on a touch tablet that never touched its switch: games open on the mat, Settings says
 * On, Off lasts, and the screens that teach keep their side panel. (Every other playmat spec stores
 * the mode; the rule per device is in app/test/playmat-pref.test.ts.)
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
  // iPadOS Safari asks for desktop sites, so it says Mac.
  userAgent:
    'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Safari/605.1.15',
});

test.beforeEach(({ page: _page }, info) => {
  test.skip(info.project.name !== '720p', 'sets its own size: one run is enough');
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
            .find((r) => new RegExp(`/MatPlate-[^/]*\\.${ext}$`).test(r.name)),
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
    performance.getEntriesByType('resource').some((r) => /\/MatPlate-/.test(r.name)),
  );

test('a first visit never shows the side panel before the mat', async ({ page }) => {
  // Every frame from the first: what the board's page has on it.
  await page.addInitScript(() => {
    const seen: string[] = [];
    Object.assign(window, { seen });
    const look = () => {
      const now = document.querySelector('.mat-plate')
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
  await expect(page.locator('.mat-plate')).toHaveCount(1);
  expect(await page.evaluate(() => (window as unknown as { seen: string[] }).seen)).toEqual([
    'neither',
    'mat',
  ]);
});

test('a game opens on the mat; Settings says On; Off there lasts', async ({ page }) => {
  await startGame(page, LATE);
  // Not waited for: once its code is here, the mat is. (The checks below that it is absent rest on it.)
  await matArrived(page);
  expect(await page.locator('.mat-plate').count()).toBe(1);
  await expect(page.locator('.mat-plate').getByTestId('end-turn')).toBeVisible();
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
  expect(await page.locator('.mat-plate').count()).toBe(0);
});

const TEACHING: [string, (page: Page) => Promise<void>][] = [
  [
    'the tutorial',
    async (page) => {
      await page.goto('./tutorial?restart=1');
      await expect(page.getByTestId('tutorial-card')).toBeVisible({ timeout: 30_000 });
    },
  ],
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
];
for (const [name, open] of TEACHING)
  test(`${name} keeps its side panel, and does not offer the switch`, async ({ page }) => {
    test.setTimeout(120_000);
    await serveArt(page);
    await open(page);
    await expect(page.getByRole('application', { name: /^Game board/ })).toBeVisible();
    const rail = page.locator('.rail');
    await expect(rail).not.toHaveClass(/mat-rail/);
    expect((await box(rail)).width).toBeGreaterThan(200);
    expect(await page.locator('.mat-plate').count()).toBe(0);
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

test.describe('an iPad mini on its side, under Safari’s bar and its tabs', () => {
  test.use({ viewport: { width: 1133, height: 612 }, screen: { width: 1133, height: 744 } });

  test('the page is laid out a little wider, so the mat fits', async ({ page }) => {
    await startGame(page, 'scenario=late&seed=7');
    await expect(page.locator('.mat-plate')).toHaveCount(1);
    expect(await page.evaluate(() => window.innerWidth)).toBe(1201);
    const spread = page.locator('.hand-out');
    expect(await spread.evaluate((e) => e.scrollWidth <= e.clientWidth)).toBe(true);
  });
});

test('in full screen the menu is beside Safari’s own ✕, and back at the edge after', async ({
  page,
}) => {
  await startGame(page, LATE);
  const menu = page.getByRole('button', { name: 'Game menu' });
  await expect.poll(async () => (await box(menu)).x).toBeLessThan(20);
  await menu.tap();
  await page.getByRole('menuitem', { name: 'Fullscreen' }).tap();
  // Safari's button takes 80 points from the corner.
  await expect.poll(async () => (await box(menu)).x).toBeGreaterThan(80);
  await menu.tap();
  await page.getByRole('menuitem', { name: 'Fullscreen' }).tap();
  await expect.poll(async () => (await box(menu)).x).toBeLessThan(20);
});
