/**
 * The drag's feel (board.md §4.3; owner, 2026-12-07): a card dropped on an area lands at the place
 * it really goes and hands over to the real card; a drop off every target springs home with "Not
 * there"; reduced motion moves the card with no lift or lean. And by finger (a tablet): a drag
 * plays a card, the card rides above the fingertip, a second finger calls the drag off, a wrong
 * drop does nothing, a tap still selects, and a Counter can be dragged.
 */
import { expect, test, type Page } from '@playwright/test';
import { nextDecision, startGame } from './game-support.ts';
import { drag, mid, settledBox } from './support/drag.ts';

const LATE = 'scenario=late&seed=7&speed=step';
const playable = (page: Page) => page.locator('[data-zone="hand"][data-glyph="play"]').first();
/** A hand card's grip: near its top, where it shows even when the hand only peeks. */
const grip = async (page: Page) => {
  const b = (await playable(page).boundingBox())!;
  return { x: b.x + b.width / 2, y: b.y + 14 };
};
const ghostBox = (page: Page) =>
  page.locator('.drag-ghost').evaluate((e) => {
    const r = e.getBoundingClientRect();
    return { x: r.x, y: r.y, width: r.width, height: r.height };
  });

test.describe('by mouse', () => {
  test('a card held over the Character area snaps to its slot and lands there', async ({
    page,
  }) => {
    await startGame(page, LATE);
    const name = (await playable(page).getAttribute('data-card'))!;
    const d = await drag(page, await grip(page));
    await expect(page.locator('.dspot.play')).toHaveCount(1);
    const spot = (await page.locator('.dspot.play').boundingBox())!;
    await d.to({ x: spot.x + 20, y: spot.y + spot.height / 2 });
    await expect(page.locator('.dspot.play.over')).toHaveCount(1);
    // The place it will go is outlined, and the card settles onto it (not under the pointer).
    const land = (await page.locator('.dland').boundingBox())!;
    await expect
      .poll(async () => {
        const g = await ghostBox(page);
        return Math.hypot(mid(g).x - mid(land).x, mid(g).y - mid(land).y);
      })
      .toBeLessThan(3);
    await d.up();
    const played = page.locator(`[data-zone="my-chars"].bc[data-card="${name}"]`);
    await expect(played).toHaveCount(1);
    const at = (await played.boundingBox())!;
    expect(Math.hypot(mid(at).x - mid(land).x, mid(at).y - mid(land).y)).toBeLessThan(4);
    // The dragged card handed over to the real one: nothing is left in the drag layer, and the
    // real card did not replay its arrival.
    await expect(page.locator('.drag-ghosts > *')).toHaveCount(0);
    expect(await played.evaluate((e) => e.style.animationName || e.style.animation)).toMatch(
      /none/,
    );
  });

  test('a drop off every target says "Not there" and the card springs home', async ({ page }) => {
    await startGame(page, LATE);
    const hand = await page.locator('[data-zone="hand"].bc').count();
    const d = await drag(page, await grip(page), { x: 200, y: 150 });
    await expect(page.locator('.board')).toHaveAttribute('data-nodrop', '1');
    await d.up();
    await expect(page.locator('.drag-nope')).toHaveText('Not there');
    await expect(page.locator('.drag-ghosts > *')).toHaveCount(0);
    await expect(page.locator('.drag-nope')).toHaveCount(0);
    expect(await page.locator('[data-zone="hand"].bc').count()).toBe(hand);
    await expect(page.locator('#decision')).toHaveAttribute('data-kind', 'main');
  });

  test('with reduced motion the card moves with no lift, lean or flight', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await startGame(page, LATE);
    const d = await drag(page, await grip(page), { x: 400, y: 300 }, { steps: 4 });
    const t = await page.locator('.drag-ghost').evaluate((e) => e.style.transform);
    expect(t).toContain('scale(1)');
    expect(t).toContain('rotate(0deg)');
    // No 3D lean either (slice 13).
    expect(t).not.toContain('perspective');
    await d.up();
    await expect(page.locator('.drag-ghosts > *')).toHaveCount(0);
  });

  test('a fast drag leans the card, and it straightens when the pointer stops', async ({
    page,
  }) => {
    await startGame(page, LATE);
    const from = await grip(page);
    const d = await drag(page, from, { x: from.x - 300, y: from.y - 200 }, { steps: 4 });
    const lean = () =>
      page
        .locator('.drag-ghost')
        .evaluate((e) => Number(/rotate\((-?[\d.]+)deg\)/.exec(e.style.transform)?.[1] ?? 0));
    expect(Math.abs(await lean())).toBeGreaterThan(0.5);
    // Slice 13: it also leans in 3D.
    expect(await page.locator('.drag-ghost').evaluate((e) => e.style.transform)).toContain(
      'perspective(',
    );
    await expect.poll(async () => Math.abs(await lean())).toBeLessThan(0.2);
    await page.keyboard.press('Escape');
    await d.up();
  });
});

test.describe('by finger', () => {
  // Beside the side panel; the mat's drags are in playmat.spec.ts.
  test.beforeEach(({ page }) =>
    page.addInitScript(() => window.localStorage.setItem('optcg.playmat.v1', 'off')),
  );
  test.use({ hasTouch: true, viewport: { width: 1180, height: 740 } });
  // One run is enough: the touch path is the same at both window sizes (Chromium only: the input
  // is sent through its DevTools protocol).
  test.beforeEach(({ browserName }, info) => {
    test.skip(browserName !== 'chromium' || info.project.name !== '720p', 'one touch run');
  });

  test('a drag plays a card, riding above the fingertip', async ({ page }) => {
    await startGame(page, LATE);
    const name = (await playable(page).getAttribute('data-card'))!;
    const from = await grip(page);
    const d = await drag(page, from, { x: from.x, y: from.y - 160 }, { touch: true });
    await expect(page.locator('.board')).toHaveAttribute('data-dragging', 'play');
    // The card is above the finger, so the finger does not hide it.
    await expect.poll(async () => mid(await ghostBox(page)).y).toBeLessThan(from.y - 160 - 30);
    await expect(page.locator('.drag-finger')).toHaveCount(1);
    const spot = (await page.locator('.dspot.play').boundingBox())!;
    await d.to({ x: spot.x + spot.width / 2, y: spot.y + spot.height / 2 + 72 });
    await expect(page.locator('.dspot.play.over')).toHaveCount(1);
    await d.up();
    await expect(page.locator(`[data-zone="my-chars"].bc[data-card="${name}"]`)).toHaveCount(1);
    await expect(page.getByRole('dialog', { name: /^Card details: / })).toHaveCount(0);
  });

  test('a second finger calls the drag off', async ({ page }) => {
    await startGame(page, LATE);
    const hand = await page.locator('[data-zone="hand"].bc').count();
    const d = await drag(page, await grip(page), { x: 500, y: 330 }, { touch: true });
    await expect(page.locator('.dspot')).toHaveCount(1);
    await d.second({ x: 1000, y: 200 });
    await expect(page.locator('.dspot')).toHaveCount(0);
    await d.up();
    await expect(page.locator('.drag-ghosts > *')).toHaveCount(0);
    expect(await page.locator('[data-zone="hand"].bc').count()).toBe(hand);
  });

  test('a drop off every target does nothing; a tap still selects', async ({ page }) => {
    await startGame(page, LATE);
    const hand = await page.locator('[data-zone="hand"].bc').count();
    const d = await drag(page, await grip(page), { x: 160, y: 120 }, { touch: true });
    // (It is there for 900 ms: looked for from before the finger lifts, on every frame.)
    const said = page.waitForFunction(
      () => document.querySelector('.drag-nope')?.textContent === 'Not there',
    );
    await Promise.all([said, d.up()]);
    expect(await page.locator('[data-zone="hand"].bc').count()).toBe(hand);
    await page.locator('[data-zone="my-row"].bc-leader').tap();
    await expect(page.getByRole('menuitem', { name: /^Attack/ })).toBeVisible();
  });

  for (const mat of ['off', 'on'])
    test(`a quick drag on a page that is busy is still a drag (the mat ${mat})`, async ({
      page,
    }) => {
      await page.addInitScript((m) => window.localStorage.setItem('optcg.playmat.v1', m), mat);
      await page.setViewportSize({ width: 1180, height: 820 });
      await startGame(page, LATE);
      // The page does nothing for longer than a long press, from the moment the finger lands.
      await page.evaluate(() =>
        window.addEventListener(
          'pointerdown',
          () => {
            const t = performance.now();
            while (performance.now() - t < 700);
          },
          { once: true },
        ),
      );
      const from = await grip(page);
      const d = await drag(page, from, { x: from.x, y: from.y - 160 }, { touch: true });
      await expect(page.locator('.dspot.play')).toHaveCount(1);
      await d.up();
    });

  // The page hears of the finger only after the long press's timer has rung; the events' own times say
  // that the finger was quick.
  for (const mat of ['off', 'on'])
    for (const what of ['tap', 'drag'] as const)
      test(`a quick ${what} that a busy page hears of late is no long press (the mat ${mat})`, async ({
        page,
      }) => {
        await page.addInitScript((m) => window.localStorage.setItem('optcg.playmat.v1', m), mat);
        await page.setViewportSize({ width: 1180, height: 820 });
        await startGame(page, LATE);
        const leader = page.locator('[data-zone="my-row"].bc-leader');
        const at = what === 'tap' ? mid((await leader.boundingBox())!) : await grip(page);
        const s = await page.context().newCDPSession(page);
        const t = Date.now() / 1000;
        const touch = (type: 'touchStart' | 'touchMove' | 'touchEnd', ms: number, up = 0) =>
          s.send('Input.dispatchTouchEvent', {
            type,
            touchPoints: type === 'touchEnd' ? [] : [{ x: at.x, y: at.y - up }],
            timestamp: t + ms / 1000,
          });
        await touch('touchStart', 0);
        const preview = page.locator('.mat-hold, .dock.pinned');
        await expect(preview).toBeVisible();
        if (what === 'drag') {
          for (let i = 1; i <= 8; i++) await touch('touchMove', i * 16, i * 20);
          await expect(page.locator('.dspot.play')).toHaveCount(1);
          await expect(preview).toHaveCount(0);
        }
        await touch('touchEnd', 200);
        if (what === 'tap')
          await expect(page.locator('#decision')).toHaveAttribute(
            'data-mode',
            mat === 'on' ? 'target' : 'selected',
          );
      });

  // Chromium takes the click from the tap that follows a fling. (On Linux; not in a Mac's Chromium,
  // so this asks what prevents it: no move of a drag is left to the browser.)
  for (const mat of ['off', 'on'])
    test(`a drag that ends at speed is no fling (the mat ${mat})`, async ({ page }) => {
      await page.addInitScript((m) => window.localStorage.setItem('optcg.playmat.v1', m), mat);
      await page.setViewportSize({ width: 1180, height: 820 });
      await startGame(page, LATE);
      await page.evaluate(() => {
        const left: number[] = [];
        Object.assign(window, { left });
        window.addEventListener('touchmove', (e) => {
          if (document.querySelector('.board[data-dragging]') && !e.defaultPrevented) left.push(1);
          document.body.dataset.moves = String(Number(document.body.dataset.moves ?? 0) + 1);
        });
      });
      const d = await drag(page, await grip(page), { x: 160, y: 120 }, { touch: true });
      await d.up();
      expect(await page.evaluate(() => Number(document.body.dataset.moves))).toBeGreaterThan(3);
      expect(await page.evaluate(() => (window as unknown as { left: number[] }).left)).toEqual([]);
      await page.locator('[data-zone="my-row"].bc-leader').tap();
      await expect(page.locator('#decision')).toHaveAttribute(
        'data-mode',
        mat === 'on' ? 'target' : 'selected',
      );
    });

  test('after a card was held and the finger slid off it, the next tap counts', async ({
    page,
  }) => {
    await startGame(page, LATE);
    const s = await page.context().newCDPSession(page);
    const touch = (type: 'touchStart' | 'touchMove' | 'touchEnd', at?: { x: number; y: number }) =>
      s.send('Input.dispatchTouchEvent', { type, touchPoints: at ? [at] : [] });
    const at = await grip(page);
    await touch('touchStart', at);
    await expect(page.getByRole('dialog', { name: /^Card details: / })).toBeVisible();
    await touch('touchMove', { x: at.x - 60, y: at.y - 60 });
    await touch('touchEnd');
    await page.locator('[data-zone="my-row"].bc-leader').tap();
    await expect(page.getByRole('menuitem', { name: /^Attack/ })).toBeVisible();
  });

  test('a Counter card dragged by finger onto the defended Leader is added', async ({ page }) => {
    await startGame(page, 'scenario=defend&speed=4');
    expect(await nextDecision(page)).toBe('main');
    await page.locator('[data-zone="my-row"].bc-leader').tap();
    await page.getByRole('menuitem', { name: /^Attack/ }).tap();
    await page.locator('[data-zone="opp-row"].bc-leader').tap();
    await page.locator('#confirm-attack').tap();
    expect(await nextDecision(page)).toBe('block');
    await page.locator('.hand-veil').tap();
    // The hand slides up once shown: take the grip once the card is still.
    const b = await settledBox(page.locator('[data-zone="hand"][data-glyph="play"]').first());
    const leader = mid((await page.locator('[data-zone="my-row"].bc-leader').boundingBox())!);
    const d = await drag(
      page,
      { x: b.x + 20, y: b.y + 14 },
      { x: leader.x, y: leader.y + 72 },
      { touch: true },
    );
    await expect(page.locator('.dspot-label')).toContainText(/Counter \+1000/);
    await d.up();
    await expect(page.locator('[role="menu"][aria-label^="Defense for "] .ab-note')).toContainText(
      '6000 vs 7000',
    );
  });
});
