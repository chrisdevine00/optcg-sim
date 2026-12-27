/**
 * Key hints follow the input (src/play/game/keyHints.ts): a finger has no use for them, a keyboard
 * or a mouse does. The last input decides, not the device, and no button moves as its hint goes.
 */
import { expect, test, type Page } from '@playwright/test';
import { chooseAttack, nextDecision, serveArt, startGame } from './game-support.ts';
import { SIDEWAYS, UPRIGHT } from './support/mat.ts';

const LATE = 'scenario=late&seed=7&speed=4';
const LAYOUTS = [
  ['sideways', SIDEWAYS, true],
  ['upright', UPRIGHT, true],
  ['rail', SIDEWAYS, false],
] as const;

test.beforeEach(({ page: _page }, info) => {
  test.skip(info.project.name !== '720p', 'sets its own sizes: one run is enough');
});

/** The keys a player sees, of those in the page. */
const seen = (page: Page, within = '.play') =>
  page.locator(`${within} kbd`).evaluateAll((all) =>
    all
      .filter((k) => {
        const s = getComputedStyle(k);
        const r = k.getBoundingClientRect();
        return s.opacity !== '0' && s.clipPath === 'none' && r.width > 2;
      })
      .map((k) => k.textContent),
  );
const buttons = (page: Page) =>
  page
    .locator('#decision button:visible, .mat-bar button:visible, .spread-foot button')
    .evaluateAll((all) =>
      all.map((b) => [b.textContent, ...Object.values(b.getBoundingClientRect().toJSON())]),
    );
/** Where they are once the prompt has slid in. */
async function settled(page: Page) {
  let last: unknown;
  await expect
    .poll(async () => {
      const was = JSON.stringify(last);
      last = await buttons(page);
      return JSON.stringify(last) === was;
    })
    .toBe(true);
  return last;
}

async function open(page: Page, size: { width: number; height: number }, mat: boolean) {
  await page.setViewportSize(size);
  // Stored either way: a tablet's default is the mat, and the 'rail' layout is the one without it.
  await page.addInitScript(
    (v) => window.localStorage.setItem('optcg.playmat.v1', v),
    mat ? 'on' : 'off',
  );
  await startGame(page, LATE);
  await expect(page.locator('.mat-bar')).toHaveCount(mat ? 1 : 0);
}
/** The attack's Confirm, by touch: Cancel has Esc and Confirm has Enter. */
async function aim(page: Page) {
  await page.locator('[data-zone="my-row"].bc-leader').tap();
  // (On the mat a card that can only attack asks at once for its target.)
  if (!(await page.locator('.mat-bar').count()))
    await page.getByRole('menuitem', { name: /^Attack/ }).tap();
  await page.locator('[data-zone="opp-row"].bc-leader').tap();
  await expect(page.locator('#confirm-attack')).toBeVisible();
}
/** A finger down on it, and held. */
async function press(page: Page, sel: string) {
  const b = (await page.locator(sel).boundingBox())!;
  const cdp = await page.context().newCDPSession(page);
  const at = [{ x: b.x + b.width / 2, y: b.y + b.height / 2 }];
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: at });
  return () => cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
}

test.describe('a tablet', () => {
  test.use({ hasTouch: true, isMobile: true });

  for (const [name, size, mat] of LAYOUTS)
    test(`${name}: none by touch, all with a keyboard, none again, and nothing moves`, async ({
      page,
    }) => {
      await open(page, size, mat);
      expect(await page.evaluate(() => matchMedia('(pointer: coarse)').matches)).toBe(true);
      // From the first look, before anything was touched.
      expect(await seen(page)).toEqual([]);
      await aim(page);
      expect(await seen(page)).toEqual([]);
      await page.keyboard.press('q');
      // (The mat's bar never writes its keys: they are on the shortcut sheet, and told by name.)
      expect(await seen(page, '#decision')).toEqual(
        mat ? [] : expect.arrayContaining(['Esc', 'Enter']),
      );
      const before = await settled(page);
      const lift = await press(page, '#confirm-attack');
      await expect.poll(() => seen(page)).toEqual([]);
      expect(await buttons(page)).toEqual(before);
      // The finger is still on the button it was put on.
      await lift();
      await expect(page.locator('#confirm-attack')).toHaveCount(0);
      expect(await seen(page)).toEqual([]);
    });

  test('a mouse: its first move shows them, and nothing moves under its press', async ({
    page,
  }) => {
    await open(page, SIDEWAYS, false);
    await aim(page);
    const over = async () => {
      const b = (await page.locator('#confirm-attack').boundingBox())!;
      await page.mouse.move(b.x + b.width / 2, b.y + b.height / 2);
    };
    await settled(page);
    await over();
    await expect.poll(() => seen(page, '#decision')).toEqual(expect.arrayContaining(['Enter']));
    const before = await settled(page);
    await over();
    await page.mouse.down();
    expect(await buttons(page)).toEqual(before);
    await page.mouse.up();
    await expect(page.locator('#confirm-attack')).toHaveCount(0);
  });

  test('a mouse pressed before it ever moved: the hints wait', async ({ page }) => {
    await open(page, SIDEWAYS, false);
    await aim(page);
    const before = await settled(page);
    await page.evaluate(() =>
      document
        .getElementById('confirm-attack')!
        .dispatchEvent(new PointerEvent('pointerdown', { pointerType: 'mouse', bubbles: true })),
    );
    expect(await seen(page)).toEqual([]);
    expect(await buttons(page)).toEqual(before);
  });

  test('buttons as wide as their words do not move either', async ({ page }) => {
    await page.setViewportSize(SIDEWAYS);
    await page.addInitScript(() => window.localStorage.setItem('optcg.playmat.v1', 'off'));
    await startGame(page, 'p1=training%3Afranky-base&p2=OP17-039-rocks%231&seed=7&speed=4');
    if ((await nextDecision(page)) === 'chooseFirst') await page.locator('#first-btn').tap();
    await expect(page.locator('#keep-btn')).toBeVisible();
    await page.keyboard.press('q');
    expect(await seen(page, '.spread-foot')).toEqual(expect.arrayContaining(['K', 'R']));
    const before = await settled(page);
    const lift = await press(page, '#redraw-btn');
    expect(await seen(page)).toEqual([]);
    expect(await buttons(page)).toEqual(before);
    await lift();
    expect(await nextDecision(page)).toBe('newHand');
  });

  test('the intro’s Skip has none either', async ({ page }) => {
    await serveArt(page);
    await page.addInitScript(() => window.localStorage.removeItem('optcg.intro.v1'));
    await page.goto('./play?p1=training%3Afranky-base&p2=OP17-039-rocks%231&seed=7&start=1');
    await expect(page.locator('.vs-skip')).toBeVisible({ timeout: 15_000 });
    expect(await seen(page, '.vs')).toEqual([]);
  });

  test('the shortcut sheet still has its keys', async ({ page }) => {
    await open(page, SIDEWAYS, true);
    await page.locator('.mat-menu').tap();
    await page.getByRole('menuitem', { name: 'Keyboard shortcuts' }).tap();
    await expect(page.getByRole('dialog', { name: 'Keyboard shortcuts' })).toBeVisible();
    expect((await seen(page)).length).toBeGreaterThan(10);
  });

  // Beside the board the panel is in view from the start; on the mat it is a closed drawer.
  for (const [name, mat] of [
    ['rail', false],
    ['mat', true],
  ] as const)
    test(`${name}, watching: the names keep the keys, and typing in a field is not using them`, async ({
      page,
    }) => {
      await page.setViewportSize(SIDEWAYS);
      await page.addInitScript(
        (v) => window.localStorage.setItem('optcg.playmat.v1', v),
        mat ? 'on' : 'off',
      );
      await serveArt(page);
      await page.goto(
        './watch?a=training%3Afranky-base&b=training%3Afranky-gp&ta=rookie&tb=rookie&seed=7&start=1',
      );
      await expect(page.getByRole('application', { name: /^Game board/ })).toBeVisible({
        timeout: 30_000,
      });
      await expect(page.locator('.mat-bar')).toHaveCount(mat ? 1 : 0);
      // Out of sight, but still told: in the panel button's name, or as the plate button's shortcut.
      expect(await seen(page)).toEqual([]);
      const next = page.getByRole('button', { name: mat ? /^Next move/ : 'Next move .' });
      await expect(next).toBeVisible();
      if (mat) await expect(next).toHaveAttribute('aria-keyshortcuts', '.');
      await next.tap();
      if (mat) await page.getByRole('button', { name: 'Reasons', exact: true }).tap();
      await expect(page.getByTestId('watch-panel')).toBeInViewport();
      await page.getByTestId('watch-flag').tap();
      const note = page.getByTestId('watch-note');
      await note.pressSequentially('hm');
      await expect(note).toHaveValue('hm');
      expect(await seen(page)).toEqual([]);
      await note.blur();
      await page.keyboard.press('q');
      expect(await seen(page)).toContain('S');
    });
});

test.describe('a computer with a touch screen', () => {
  test.use({ hasTouch: true });

  test('shown, gone at a touch, and back with the mouse', async ({ page }) => {
    // (Touch emulation has no mouse: here the mouse is the first pointer, as on a laptop.)
    await page.addInitScript(() => {
      const real = window.matchMedia.bind(window);
      window.matchMedia = (q) =>
        real(
          q === '(pointer: coarse)'
            ? 'not all'
            : q === '(hover: hover) and (pointer: fine)'
              ? 'all'
              : q,
        );
    });
    await startGame(page, LATE);
    // Its touch screen does not make it a tablet: the side panel is there.
    await expect(page.locator('.rail #endturn-btn')).toBeVisible();
    await expect(page.locator('.mat-bar')).toHaveCount(0);
    expect(await seen(page)).toContain('E');
    const before = await settled(page);
    await page.locator('.turn-chip').tap();
    expect(await seen(page)).toEqual([]);
    expect(await buttons(page)).toEqual(before);
    await page.locator('.turn-chip').click();
    expect(await seen(page)).toContain('E');
  });
});

test('a mouse changes nothing: both footer buttons have their keys all along', async ({ page }) => {
  await startGame(page, LATE);
  const idle = await seen(page);
  expect(idle).toContain('E');
  await page.locator('[data-zone="my-row"].bc-leader').click();
  await chooseAttack(page);
  await page.locator('[data-zone="opp-row"].bc-leader').click();
  await expect(page.locator('#confirm-attack')).toBeVisible();
  expect(await seen(page, '#decision')).toEqual(expect.arrayContaining(['Esc', 'Enter']));
  await page.keyboard.press('Escape');
  await page.keyboard.press('Escape');
  await expect.poll(() => seen(page)).toEqual(idle);
});
