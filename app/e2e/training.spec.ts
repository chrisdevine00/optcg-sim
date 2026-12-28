/**
 * Training on the mat (owner, 2026-12-27): a lesson is a position played on the real mat, with its
 * guide beside or above it. On every screen, both ways up: the words and buttons are in sight, nothing
 * lies on the mat, a wrong move says what it cost, and a card opens, changes and closes. Progress
 * outlasts a reload.
 */
import { expect, test, type Page, type Route } from '@playwright/test';
import { covered, serveArt } from './game-support.ts';
import { axe } from './m9-support.ts';
import { box, hit, inside } from './support/mat.ts';

const SCREENS = [
  ['iPhone', { width: 393, height: 659 }],
  ['iPhone, full screen', { width: 402, height: 874 }],
  ['iPad', { width: 834, height: 1107 }],
  ['iPad sideways', { width: 1194, height: 790 }],
  ['iPad mini sideways', { width: 1133, height: 700 }],
  ['desktop', { width: 1440, height: 900 }],
] as const;

const card = (page: Page) => page.getByTestId('scene-card');
const mine = '[data-zone="my-row"].bc-leader';
const theirs = '[data-zone="opp-row"].bc-leader';
const on = (page: Page, id: string) => page.locator(`.board .bc[data-card="${id}"]`).first();

async function open(page: Page, path: string) {
  await serveArt(page);
  await page.goto(`./${path}`);
  await expect(card(page)).toHaveAttribute('data-state', 'playing', { timeout: 30_000 });
  await expect(page.locator('.mat-bar')).toHaveCount(1);
}
/** "Ties are yours": 5000 against 5000 wins; Little Oars Jr. at 7000 does not. */
async function attack(page: Page, target: string) {
  await page.locator(mine).click();
  await on(page, target).click();
  await page.locator('#confirm-attack').click();
}
const ELMY = 'ST22-004';
const OARS = 'ST22-013';
const ART = /https:\/\/optcgapi\.com\/.*/;
const SCAN = '<svg xmlns="http://www.w3.org/2000/svg" width="600" height="838"/>';

test.describe.configure({ mode: 'parallel' });
test.beforeEach(({ page: _page }, info) => {
  test.skip(info.project.name !== '720p', 'sets its own sizes: one run is enough');
});

for (const [name, size] of SCREENS)
  test.describe(name, () => {
    test.use({ viewport: size, hasTouch: name !== 'desktop', isMobile: name !== 'desktop' });

    test('a scene: what to do is in sight, a wrong move says why, the right one is done', async ({
      page,
    }, info) => {
      await open(page, 'learn/L04/play');
      const guide = await box(page.locator('.guide'));
      const screen = await page.evaluate(() => ({
        x: 0,
        y: 0,
        width: window.innerWidth,
        height: window.innerHeight,
      }));
      expect(inside(guide, screen)).toBe(true);
      const clear = async () => {
        expect(hit(guide, await box(page.locator('.mat-bar')))).toBe(false);
        for (const s of [mine, theirs]) expect(hit(guide, await box(page.locator(s)))).toBe(false);
        // Nothing to scroll for: every word of the step is on the screen.
        const spill = await page
          .locator('.guide .g-text')
          .evaluate((el) => el.scrollHeight - el.clientHeight);
        expect(spill).toBeLessThanOrEqual(1);
        await expect.poll(() => covered(page, ['.g-prompt', '.g-actions button'])).toEqual([]);
      };
      await clear();
      await axe(page, info, `training-${name.replace(/\W+/g, '-')}`);

      await attack(page, OARS);
      await expect(card(page)).toHaveAttribute('data-state', 'missed', { timeout: 15_000 });
      await expect(page.getByTestId('scene-missed')).toBeVisible();
      await clear();
      await page.getByTestId('scene-retry').click();
      await expect(card(page)).toHaveAttribute('data-state', 'playing');

      await attack(page, ELMY);
      await expect(card(page)).toHaveAttribute('data-state', 'done', { timeout: 15_000 });
      await expect(page.getByTestId('scene-done')).toBeVisible();
      await clear();
      await page.getByTestId('scene-next').click();
      await expect(card(page)).toHaveAttribute('data-scene', 'L04/just-played');
    });
  });

for (const [name, size] of SCREENS.filter(([, s]) => s.width > 500))
  test(`${name}: a card opens in the guide, the next replaces it, and it closes`, async ({
    browser,
  }) => {
    const ctx = await browser.newContext({
      viewport: size,
      hasTouch: name !== 'desktop',
      isMobile: name !== 'desktop',
      serviceWorkers: 'block',
    });
    const page = await ctx.newPage();
    const base = test.info().project.use.baseURL!;
    await serveArt(page);
    await page.goto(`${base}learn/L04/play`);
    await expect(card(page)).toBeVisible({ timeout: 30_000 });
    const reader = page.getByRole('dialog', { name: /^Card details/ });
    const words = ['.g-prompt', '.g-actions button'];

    await on(page, ELMY).click();
    await expect(reader).toHaveAttribute('data-card', ELMY);
    // Never over the mat, nor over what the lesson says.
    const at = await box(reader);
    for (const s of ['.mat-bar', mine, theirs])
      expect(hit(at, await box(page.locator(s)))).toBe(false);
    await expect.poll(() => covered(page, words)).toEqual([]);
    // Its buttons keep to the guide beside the open card.
    const guide = await box(page.locator('.guide'));
    for (const b of await page.locator('.guide .g-actions .btn:visible').all())
      expect(inside(await box(b), guide)).toBe(true);
    // Reading a card is no mistake.
    await expect(page.getByTestId('scene-missed')).toHaveCount(0);

    await on(page, OARS).click();
    await expect(reader).toHaveAttribute('data-card', OARS);
    // The same card again, the button, Escape, and an empty part of the mat: each puts it away.
    await on(page, OARS).click();
    await expect(reader).toHaveCount(0);
    await on(page, ELMY).click();
    await page.getByRole('button', { name: 'Close card details' }).click();
    await expect(reader).toHaveCount(0);
    await on(page, ELMY).click();
    await expect(reader).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(reader).toHaveCount(0);
    await on(page, ELMY).click();
    await expect(reader).toBeVisible();
    await page.locator('[data-zid="my-chars"], [data-zid="stage"]').first().click();
    await expect(reader).toHaveCount(0);

    // A move puts it away too: the last card does not stay.
    await attack(page, ELMY);
    await expect(card(page)).toHaveAttribute('data-state', 'done', { timeout: 15_000 });
    await expect(reader).toHaveCount(0);
    await ctx.close();
  });

test.describe('a phone reads a card as in a game', () => {
  test.use({ viewport: { width: 393, height: 659 }, hasTouch: true, isMobile: true });
  test('"More" opens the whole text and closes again', async ({ page }) => {
    await open(page, 'learn/L04/play');
    const more = page.locator('.g-open');
    await more.click();
    await expect(page.getByRole('button', { name: 'Leave' })).toBeVisible();
    await expect(more).toHaveAttribute('aria-expanded', 'true');
    await more.click();
    await expect(more).toHaveAttribute('aria-expanded', 'false');
    await expect(page.locator('.guide-card')).toHaveCount(0);
  });
});

test.describe('the smallest phone: one line of guide', () => {
  test.use({ viewport: { width: 375, height: 553 }, hasTouch: true, isMobile: true });
  test('its buttons stay off the mat, and what a scene came to opens by itself', async ({
    page,
  }) => {
    await open(page, 'learn/L04/play');
    const guide = page.locator('.guide');
    await expect(guide).toHaveClass(/line/);
    const more = page.locator('.guide .g-open');
    expect(inside(await box(more), await box(guide))).toBe(true);
    await attack(page, OARS);
    const again = page.locator('.guide .btn.primary');
    await expect(again).toBeInViewport({ ratio: 1 });
    await expect(more).toHaveAttribute('aria-expanded', 'true');
    expect(hit(await box(page.locator('.guide .g-notice')), await box(again))).toBe(false);
    expect(hit(await box(guide), await box(page.locator('.mat-bar')))).toBe(false);
    await again.click();
    await expect(more).toHaveAttribute('aria-expanded', 'false');
  });
});

test('what was played is kept: after a reload, on the lesson, in Learn and in Progress', async ({
  page,
}) => {
  await open(page, 'learn/L04/play');
  await attack(page, ELMY);
  await expect(card(page)).toHaveAttribute('data-state', 'done', { timeout: 15_000 });
  await page.goto('./learn/L04');
  const scenes = page.locator('.ln-scenes li');
  await expect(scenes.first()).toHaveAttribute('data-done', '');
  await expect(scenes.nth(1)).not.toHaveAttribute('data-done', '');
  await page.reload();
  await expect(scenes.first()).toHaveAttribute('data-done', '');
  // Learn offers to go on with it, and every lesson has its card.
  await page.goto('./learn');
  await expect(page.locator('.ln-art:empty')).toHaveCount(0);
  await expect(page.getByTestId('learn-next').getByRole('link')).toHaveAttribute(
    'href',
    /\/learn\/L04[^/]*\/play/,
  );
  // Going on starts at the scene not played yet.
  await page.getByTestId('learn-next').getByRole('link').click();
  await expect(card(page)).toHaveAttribute('data-scene', 'L04/just-played', { timeout: 30_000 });
  await page.goto('./progress');
  await expect(page.getByText(/1 of 36 scenes/)).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Work on: Battle basics' })).toBeVisible();
  // Opened by itself, it has the statuses' own styles.
  await expect(page.locator('.lesson-status').first()).toHaveCSS('display', 'inline-flex');
});

test('from the keyboard: the words, the attack, and on', async ({ page }) => {
  await open(page, 'learn/L04/play');
  await expect(page.locator('#scene-text')).toBeFocused({ timeout: 5000 });
  await page.locator(mine).focus();
  await page.keyboard.press('a');
  // The key moves the focus to the first target, a moment later.
  await expect(page.locator(mine)).not.toBeFocused();
  await on(page, ELMY).focus();
  await page.keyboard.press('Enter');
  await expect(page.locator('#confirm-attack')).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(page.getByTestId('scene-next')).toBeFocused({ timeout: 15_000 });
});

for (const [how, end] of [
  ['has arrived', (r: Route) => r.fulfill({ contentType: 'image/svg+xml', body: SCAN })],
  ['has failed', (r: Route) => r.abort()],
] as const)
  test(`Learn asks for its top picture alone, and for the lessons' once it ${how}`, async ({
    page,
  }) => {
    const asked: Route[] = [];
    await page.route(ART, async (r) => {
      asked.push(r);
      if (asked.length > 1) await r.fulfill({ contentType: 'image/svg+xml', body: SCAN });
    });
    await page.goto('./learn');
    await expect.poll(() => asked.length).toBe(1);
    const top = page.getByTestId('learn-next').locator('img');
    await expect(top).toHaveAttribute('fetchpriority', 'high');
    await expect(top).toHaveAttribute('src', asked[0]!.request().url());
    // Shorter than the wait after which a slow host holds nothing up (LearnRoute, TOP_ART_MS).
    await page.waitForTimeout(700);
    expect(asked).toHaveLength(1);
    await end(asked[0]!);
    await expect(page.locator('.lh-row .face[data-art="image"]').first()).toBeVisible();
  });

test('a top picture that never comes does not hold up the lessons', async ({ page }) => {
  let n = 0;
  await page.route(ART, async (r) => {
    if (n++ > 0) await r.fulfill({ contentType: 'image/svg+xml', body: SCAN });
  });
  await page.goto('./learn');
  await expect(page.locator('.lh-row .face[data-art="image"]').first()).toBeVisible();
});
