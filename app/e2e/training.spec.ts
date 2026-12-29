/**
 * Training on the mat (owner, 2026-12-27): a lesson is a position played on the real mat, with its
 * guide beside or above it. On every screen, both ways up: the words and buttons are in sight, nothing
 * lies on the mat, a wrong move says what it cost, and a card opens, changes and closes. Progress
 * outlasts a reload.
 */
import { expect, test, type Page } from '@playwright/test';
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
const JINBE = 'ST21-005';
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
      // The battle's own numbers, as the engine worked them out.
      await expect(page.getByTestId('duel')).toHaveText(/5000\s*(against)?.*7000/s);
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

for (const [name, size] of SCREENS)
  test(`${name}: the pages that explain as they go keep their words off the mat`, async ({
    browser,
  }, info) => {
    const touch = name !== 'desktop';
    const ctx = await browser.newContext({ viewport: size, hasTouch: touch, isMobile: touch });
    const page = await ctx.newPage();
    await serveArt(page);
    for (const path of [
      'tutorial?restart=1',
      'rules/block-before-counter/show',
      'train/franky-base/lines/free-stage',
    ]) {
      await page.goto(`${info.project.use.baseURL!}${path}`);
      await expect(page.locator('.guide .g-prompt')).toBeVisible({ timeout: 30_000 });
      const over = await page.locator('.guide .g-text').evaluate((el) => {
        const last = [...el.children].at(-1)!.getBoundingClientRect().bottom;
        return last - document.querySelector('.guide .g-pips')!.getBoundingClientRect().top;
      });
      // Beside the mat the marks come first; above it the words end before them.
      if (!(await page.locator('.guide.side').count())) expect(over, path).toBeLessThanOrEqual(0);
      const spill = await page
        .locator('.guide .g-text')
        .evaluate((el) => el.scrollHeight - el.clientHeight);
      expect(spill, path).toBeLessThanOrEqual(1);
    }
    await ctx.close();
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

test.describe('a phone', () => {
  test.use({ viewport: { width: 393, height: 659 }, hasTouch: true, isMobile: true });
  test('"Look closer" opens the whole text and closes again', async ({ page }) => {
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
    const again = page.getByTestId('scene-retry');
    await expect(again).toBeInViewport({ ratio: 1 });
    const word = page.getByTestId('scene-missed');
    await expect(word).toBeInViewport({ ratio: 1 });
    expect(hit(await box(word), await box(again))).toBe(false);
    expect(hit(await box(guide), await box(page.locator('.mat-bar')))).toBe(false);
    await again.click();
    await expect(card(page)).toHaveAttribute('data-state', 'playing');
  });
});

for (const [name, size, whole] of [
  ['iPad upright', { width: 834, height: 1107 }, true],
  ['iPad mini upright', { width: 744, height: 1045 }, true],
  ['iPhone, full screen', { width: 402, height: 874 }, true],
  ['iPhone', { width: 402, height: 714 }, true],
  // (Cards would be too small to tap: the row runs off the mat's edge, as it does in a game.)
  ['iPhone, low', { width: 393, height: 659 }, false],
] as const)
  test.describe(`the opponent's top row, ${name}`, () => {
    test.use({ viewport: size, hasTouch: true, isMobile: true });
    for (const path of ['learn/L04/play', 'learn/L27/play?scene=leave-one-up'])
      test(`is in view under the guide: ${path}`, async ({ page }) => {
        await open(page, path);
        const guide = await box(page.locator('.guide'));
        const row = page.locator(
          '.board .z:is(.dondeck, .trash, .deck, .life)[data-zone="opp-row"]',
        );
        const boxes = await row.evaluateAll((els) =>
          els.map((e) => ({ y: e.getBoundingClientRect().y, h: e.getBoundingClientRect().height })),
        );
        expect(boxes).toHaveLength(4);
        for (const b of boxes)
          if (whole) expect(b.y).toBeGreaterThanOrEqual(guide.y + guide.height);
          else expect(b.y + b.h - guide.y - guide.height).toBeGreaterThanOrEqual(b.h * 0.25);
      });
  });

test('Learn starts a new player at lesson 1, and goes on at the first lesson not done', async ({
  page,
}) => {
  await serveArt(page);
  await page.goto('./learn');
  const title = page.getByRole('heading', { level: 1 });
  await expect(title).toHaveText(/^Lesson 1,/);
  await page.evaluate(
    () =>
      new Promise<void>((resolve, reject) => {
        const passed = { passedAt: '2026-12-01T10:00:00.000Z', source: 'tutorial' };
        const open = indexedDB.open('optcg-sim');
        open.onerror = () => reject(open.error);
        open.onsuccess = () => {
          const t = open.result.transaction('progress', 'readwrite');
          t.objectStore('progress').put(
            { v: 1, sessions: [], lessons: { L01: passed, L02: passed, L05: passed } },
            'v1',
          );
          t.oncomplete = () => {
            open.result.close();
            resolve();
          };
        };
      }),
  );
  await page.reload();
  await expect(title).toHaveText(/^Lesson 3,/);
  await expect(page.getByTestId('learn-total')).toHaveText(/3 of 27/i);
});

test('what was played is kept: after a reload, on the lesson, in Learn and in Progress', async ({
  page,
}) => {
  await open(page, 'learn/L04/play');
  await attack(page, ELMY);
  await expect(card(page)).toHaveAttribute('data-state', 'done', { timeout: 15_000 });
  await page.goto('./learn/L04');
  await page.getByRole('button', { name: 'Read about it' }).click();
  const scenes = page.getByTestId('lesson-scenes').locator('li');
  await expect(scenes.first()).toHaveAttribute('data-done', '');
  await expect(scenes.nth(1)).not.toHaveAttribute('data-done', '');
  await page.reload();
  await expect(scenes.first()).toHaveAttribute('data-done', '');
  // Learn offers to go on with it, at the scene not played yet.
  await page.goto('./learn');
  const plate = page.getByTestId('play');
  await expect(plate).toHaveAttribute('href', /\/learn\/L04[^/]*\/play/);
  await plate.click();
  await expect(card(page)).toHaveAttribute('data-scene', 'L04/just-played', { timeout: 30_000 });
  await page.goto('./progress');
  await expect(page.getByText(/1 of 36 scenes/)).toBeVisible();
  await expect(page.getByRole('heading', { name: /Battle basics/ })).toBeVisible();
});

test('the last scene ends on the stage, with the next lesson one press away', async ({ page }) => {
  await open(page, 'learn/L04/play?scene=ties');
  await attack(page, ELMY);
  await expect(card(page)).toHaveAttribute('data-state', 'done', { timeout: 15_000 });
  await page.getByTestId('scene-next').click();
  await expect(card(page)).toHaveAttribute('data-scene', 'L04/just-played');
  // A DON!! on Jinbe, then both of them at the Leader.
  await page.locator('[data-zone="my-row"].rowbtn.legal, .costarea .rowbtn.legal').first().click();
  await on(page, JINBE).click();
  if ((await page.locator('#decision').getAttribute('data-mode')) === 'don')
    await page.locator('#don-done').click();
  for (const by of [on(page, JINBE), page.locator(mine)]) {
    await by.click();
    await page.locator(theirs).click();
    await page.locator('#confirm-attack').click();
    // (The battle plays out before the next attack.)
    await page.waitForTimeout(1500);
  }
  await expect(card(page)).toHaveAttribute('data-state', 'done', { timeout: 20_000 });
  await page.getByTestId('scene-next').click();
  await expect(page).toHaveURL(/\/learn\/L04[^/]*\/done$/);
  await expect(page.getByTestId('learn-total')).toContainText('1 of 27');
  const plate = page.getByTestId('play');
  await expect(plate).toBeFocused();
  await expect(plate).toHaveAccessibleName('Next: Block and counter');
  await page.keyboard.press('Enter');
  await expect(card(page)).toHaveAttribute('data-scene', /^L05\//, { timeout: 30_000 });
});

test.describe('the lists of the stage', () => {
  for (const [name, size] of [SCREENS[0], SCREENS[2], SCREENS[3], SCREENS[5]])
    test(`${name}: a lesson is picked, kept, and Back is the stage`, async ({ browser }, info) => {
      const touch = name !== 'desktop';
      const ctx = await browser.newContext({ viewport: size, hasTouch: touch, isMobile: touch });
      const page = await ctx.newPage();
      await serveArt(page);
      await page.goto(`${info.project.use.baseURL!}learn`);
      const all = page.getByRole('button', { name: 'All lessons' });
      await all.click();
      const panel = page.getByTestId('panel');
      await expect(panel.getByRole('heading', { name: 'All lessons' })).toBeFocused();
      await expect(panel.getByRole('radio')).toHaveCount(27);
      // It opens where the page was: at its top.
      await expect.poll(() => page.evaluate(() => window.scrollY)).toBe(0);
      await axe(page, info, `learn-list-${name.replace(/\W+/g, '-')}`);
      await panel.locator('[data-lesson="L05"]').click();
      await expect(page.getByTestId('side-mine')).toContainText('Block and counter');
      await expect(page).toHaveURL(/\/learn\/L05/);
      const wide = () =>
        page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
      expect(await wide()).toBe(0);
      await page.keyboard.press('Escape');
      await expect(panel).toHaveCount(0);
      await expect(all).toBeFocused();
      await expect(page.getByTestId('side-mine')).toContainText('Block and counter');
      await expect(page).toHaveURL(/\/learn\/L05/);
      await page.reload();
      await expect(page.getByTestId('side-mine')).toContainText('Block and counter');
      expect(await wide()).toBe(0);
      await ctx.close();
    });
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

test("Learn asks for its two pictures, and for the list's once it is open", async ({ page }) => {
  const asked: string[] = [];
  await page.route(ART, async (r) => {
    asked.push(r.request().url());
    await r.fulfill({ contentType: 'image/svg+xml', body: SCAN });
  });
  await page.goto('./learn/L04');
  await expect(page.locator('.fo-side .face[data-art="image"]')).toHaveCount(2);
  await page.waitForTimeout(700);
  expect(new Set(asked).size).toBe(2);
  await page.getByRole('button', { name: 'All lessons' }).click();
  await expect(page.locator('.fo-thumb .face[data-art="image"]').first()).toBeVisible();
});

test('pictures that never come do not hold up a lesson', async ({ page }) => {
  await page.route(ART, () => undefined);
  await page.goto('./learn');
  await expect(page.getByTestId('play')).toBeVisible();
  await page.getByTestId('play').click();
  await expect(page).toHaveURL(/\/tutorial/);
});
