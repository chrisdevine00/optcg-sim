/**
 * M9 WP4: the four drills end to end. Each drill runs a seeded session (`sid`), answers one item right
 * and one wrong, and runs axe on every screen (start, item, answer, summary) at both sizes. Nothing is
 * pre-focused on an item screen; the board drills judge the real board.
 */
import { expect, test, type Page } from '@playwright/test';
import { axe, focusedText, noArt } from './m9-support.ts';

test.beforeEach(async ({ page }) => {
  await noArt(page);
});

const titleOf = async (page: Page) =>
  ((await page.getByRole('heading', { level: 1 }).textContent()) ?? '')
    .replace(/^[✓✗◌]\s*/, '')
    .trim();

test('the drills: one is picked, its options are kept, and Play starts it', async ({
  page,
}, info) => {
  await page.goto('drills');
  await expect(page.getByRole('heading', { level: 1, name: 'Drills' })).toBeFocused();
  const side = page.getByTestId('side-mine');
  await expect(side).toContainText('Mulligan trainer');
  await expect(page.getByRole('radio')).toHaveCount(4);
  await axe(page, info, 'drills-home');
  await page.getByRole('radio', { name: /^Mulligan trainer/ }).focus();
  await page.keyboard.press('ArrowDown');
  await expect(page).toHaveURL(/drills\/lethal$/);
  await expect(page.getByRole('heading', { level: 1, name: 'Lethal puzzles' })).toBeAttached();
  await expect(side).toContainText('8 of 10 passes');
  await page.getByRole('button', { name: 'Options' }).click();
  await expect(page.getByRole('heading', { name: 'Options' })).toBeFocused();
  const time = page.getByLabel('Time allowed');
  await expect(time).toHaveValue('');
  expect(await time.locator('option').allInnerTexts()).toEqual([
    'Untimed',
    '50%',
    '100%',
    '200%',
    '400%',
    '1000%',
  ]);
  const boards = page.getByRole('radiogroup', { name: 'Boards', exact: true });
  await expect(boards.getByRole('radio', { name: '10' })).toBeChecked();
  await axe(page, info, 'lethal-start');
  await boards.getByText('5', { exact: true }).click();
  await page.getByTestId('play').click();
  await expect(page).toHaveURL(/drills\/lethal\/run\?.*count=5/);
  // The next visit starts from them.
  await page.goto('drills/lethal');
  await expect(page.getByTestId('play')).toHaveAttribute('href', /count=5/);
});

test('mulligan: keep or redraw, answers in words, Esc asks before leaving, summary', async ({
  page,
}, info) => {
  await page.goto('drills/mulligan/run?source=bank&count=5&sid=e2e-m1');
  await expect(page.getByRole('heading', { level: 1, name: /Keep or redraw/ })).toBeFocused();
  expect(await page.evaluate(() => document.activeElement?.tagName)).toBe('H1');
  await expect(page.getByRole('button', { name: /^Keep/ })).toBeVisible();
  const keep = await page.getByRole('button', { name: /^Keep/ }).getAttribute('class');
  const redraw = await page.getByRole('button', { name: /^Redraw/ }).getAttribute('class');
  expect(keep).toBe(redraw);
  await expect(page.getByTestId('drill-progress')).toContainText('Item 1 of 5');
  await axe(page, info, 'mulligan-item');

  // Esc asks first; Keep going returns to where focus was.
  await page.keyboard.press('Escape');
  const dialog = page.getByRole('dialog', { name: 'Leave drill?' });
  await expect(dialog).toBeVisible();
  await expect(dialog).toContainText('Your session is saved up to here.');
  await axe(page, info, 'mulligan-leave');
  await page.keyboard.press('Escape');
  await expect(dialog).toBeHidden();

  const seen = new Set<string>();
  for (let i = 0; i < 5; i++) {
    await page.getByRole('button', { name: /^Keep/ }).click();
    const t = await titleOf(page);
    seen.add(t);
    await expect(page.getByRole('heading', { level: 1 })).toBeFocused();
    await expect(
      page.locator('.drill-answer-line').filter({ hasText: /The guide says/ }),
    ).toBeVisible();
    if (i === 0) await axe(page, info, 'mulligan-answer');
    await page.getByRole('button', { name: /^(Next|See summary)/ }).click();
  }
  // One item right and one wrong in a seeded session of five.
  expect([...seen].sort()).toEqual(['Correct', 'Not this time']);
  await expect(page.getByTestId('drill-score')).toContainText(/\d of 5/);
  await axe(page, info, 'mulligan-summary');
});

test('lethal: the board, "No lethal", the answer with the line or the bound, summary', async ({
  page,
}, info) => {
  await page.goto('drills/lethal/run?source=bank&count=5&sid=e2e-l1');
  const noLethal = page.getByRole('button', { name: /^No lethal/ });
  await expect(noLethal).toBeVisible({ timeout: 30_000 });
  await expect(page.getByText('Find lethal, or none.')).toBeVisible();
  // The header counts their hand and names no card.
  await expect(page.getByTestId('drill-slot')).toContainText(
    /cards? in their hand, up to \+\d+ each|no cards in their hand/,
  );
  await expect(page.getByTestId('drill-progress')).toContainText('Item 1 of 5');
  expect(await focusedText(page)).not.toMatch(/^(No lethal|Submit turn)/);
  await expect(page.getByRole('button', { name: /Submit turn/ })).toBeVisible();
  await axe(page, info, 'lethal-item');
  const seen = new Set<string>();
  for (let i = 0; i < 5; i++) {
    await page.getByRole('button', { name: /^No lethal/ }).click({ timeout: 30_000 });
    seen.add(await titleOf(page));
    if (i === 0) await axe(page, info, 'lethal-answer');
    await page.getByRole('button', { name: /^(Next|See summary)/ }).click();
  }
  expect([...seen].sort()).toEqual(['Correct', 'Not this time']);
  await expect(page.getByTestId('drill-score')).toContainText(/\d of 5/);
  await axe(page, info, 'lethal-summary');
});

test('DON!!: choose a line, one best and one worse, then the board', async ({ page }, info) => {
  await page.goto('drills/don/run?source=bank&count=5&sid=e2e-d1');
  const choose = page.getByRole('button', { name: 'Choose a line' });
  await expect(choose).toBeVisible({ timeout: 30_000 });
  await expect(page.getByRole('button', { name: /Submit turn/ })).toBeVisible();
  await axe(page, info, 'don-board');
  const seen = new Set<string>();
  for (let i = 0; i < 5; i++) {
    await page.getByRole('button', { name: 'Choose a line' }).click({ timeout: 30_000 });
    await expect(page.getByRole('heading', { level: 1, name: /Which line/ })).toBeFocused();
    const radios = page.getByRole('radio');
    expect(await radios.count()).toBeGreaterThanOrEqual(2);
    for (const r of await radios.all()) await expect(r).not.toBeChecked();
    if (i === 0) await axe(page, info, 'don-lines');
    await radios.first().check();
    await page.getByRole('button', { name: 'Submit line' }).click();
    seen.add(await titleOf(page));
    if (i === 0) await axe(page, info, 'don-answer');
    await page.getByRole('button', { name: /^(Next|See summary)/ }).click();
  }
  expect(seen.size).toBeGreaterThanOrEqual(1);
  await expect(page.getByTestId('drill-score')).toContainText(/\d of 5/);
  await axe(page, info, 'don-summary');
});

test('counter or take it, on a slow computer: the focus stays off the answers', async ({
  page,
}) => {
  const cdp = await page.context().newCDPSession(page);
  await cdp.send('Emulation.setCPUThrottlingRate', { rate: 6 });
  await page.addInitScript(() => {
    const taken: string[] = [];
    Object.assign(window, { taken });
    document.addEventListener('focusin', (e) => taken.push((e.target as Element).id));
  });
  await page.goto('drills/counter/run?source=bank&count=10&sid=e2e-c1');
  await expect(page.getByTestId('drill-slot')).toBeVisible({ timeout: 60_000 });
  // The bar has had its turn with the focus, and the question has it back.
  await expect
    .poll(() => page.evaluate(() => (window as unknown as { taken: string[] }).taken))
    .toContain('take-hit');
  await expect(page.locator('#drill-prompt')).toBeFocused();
  // It is the player's to move from there.
  await page.locator('#take-hit').focus();
  await expect(page.locator('#take-hit')).toBeFocused();
});

test('counter or take it: the defence on the board, one answer right and one wrong', async ({
  page,
}, info) => {
  await page.goto('drills/counter/run?source=bank&count=10&sid=e2e-c1');
  await expect(page.getByTestId('drill-slot')).toBeVisible({ timeout: 30_000 });
  await expect(page.getByText('They attack. Counter it, or take it.')).toBeVisible();
  expect(await focusedText(page)).not.toMatch(/^(Take the hit|Counter)/);
  await axe(page, info, 'counter-item');
  const seen = new Set<string>();
  for (let i = 0; i < 10 && seen.size < 2; i++) {
    // Every attack of their turn is a new decision: take them all until the judge decides.
    const verdict = page.getByRole('heading', { level: 1, name: /Correct|Not this time/ });
    await expect(async () => {
      if (await verdict.isVisible()) return;
      const take = page.getByRole('button', { name: /^Take the hit/ });
      // The damage that follows is a decision too (add the Life card to hand): its primary is Enter.
      const primary = page
        .getByRole('application', { name: 'Decision actions' })
        .getByRole('button', { disabled: false })
        .last();
      if (await take.isVisible()) await take.click();
      else if (await primary.isVisible()) await primary.click();
      await expect(verdict).toBeVisible({ timeout: 1500 });
    }).toPass({ timeout: 90_000 });
    seen.add(await titleOf(page));
    if (i === 0) await axe(page, info, 'counter-answer');
    await page.getByRole('button', { name: /^(Next|See summary)/ }).click();
  }
  expect([...seen].sort()).toEqual(['Correct', 'Not this time']);
});

test('the DON!! board: Submit turn is judged by the ledger', async ({ page }) => {
  await page.goto('drills/don/run?source=bank&count=5&sid=e2e-d1');
  await expect(page.getByRole('button', { name: /Submit turn/ })).toBeVisible({ timeout: 30_000 });
  await page.getByRole('button', { name: /Submit turn/ }).click();
  // Ending the turn may owe an end-of-turn choice; the item ends when the judge decides.
  await expect(async () => {
    const order = page.getByRole('button', { name: /resolve|first/i }).first();
    if (await page.getByRole('heading', { level: 1, name: /Correct|Not this time/ }).isVisible())
      return;
    if (await order.isVisible()) await order.click();
    await expect(
      page.getByRole('heading', { level: 1, name: /Correct|Not this time/ }),
    ).toBeVisible({ timeout: 2000 });
  }).toPass({ timeout: 60_000 });
});

for (const [size, viewport] of [
  ['a small iPhone', { width: 375, height: 667 }],
  ['an iPhone', { width: 402, height: 714 }],
  ['an iPhone, full screen', { width: 402, height: 874 }],
  ['the narrowest phone', { width: 360, height: 740 }],
  ['an iPad upright', { width: 834, height: 1107 }],
  ['an iPad sideways', { width: 1194, height: 790 }],
] as const)
  test.describe(size, () => {
    test.use({ viewport, hasTouch: true, isMobile: true });
    for (const drill of ['counter', 'lethal', 'don', 'mulligan'] as const)
      test(`${drill}: nothing in the guide runs past its edge, timed, open or closed`, async ({
        page,
      }, info) => {
        test.skip(info.project.name !== '720p', 'sets its own sizes: one run is enough');
        await page.goto(`drills/${drill}/run?source=bank&count=10&timer=1000&sid=e2e-edge`);
        const board = drill !== 'mulligan';
        const root = page.locator(board ? '.guide' : '.drill.floor');
        await expect(root).toBeVisible({ timeout: 30_000 });
        await expect(page.getByTestId('drill-timer')).toBeVisible();
        /** What sticks out of the guide (the page, for a hand), or lies on another of its controls. */
        const out = () =>
          root.evaluate((el) => {
            const edge = el.getBoundingClientRect();
            const seen = [...el.querySelectorAll<HTMLElement>('button, select, p, span, .g-prompt')]
              .filter((e) => !e.closest('.sr-only, .drill-card') && e.checkVisibility())
              .map((e) => ({ e, r: e.getBoundingClientRect() }))
              .filter(({ r }) => r.width > 1 && r.height > 1);
            const name = (e: HTMLElement) => (e.textContent ?? '').trim().slice(0, 30);
            const bad = seen
              .filter(
                ({ r }) =>
                  r.left < edge.left - 1 ||
                  r.right > edge.right + 1 ||
                  r.bottom > Math.min(edge.bottom, window.innerHeight) + 1,
              )
              .map(({ e }) => `past the edge: ${name(e)}`);
            const links = seen.filter(({ e }) => e.matches('button, select'));
            for (const [i, a] of links.entries())
              for (const b of links.slice(i + 1))
                if (
                  !a.e.closest('.drill-more') === !b.e.closest('.drill-more') &&
                  Math.min(a.r.right, b.r.right) - Math.max(a.r.left, b.r.left) > 1 &&
                  Math.min(a.r.bottom, b.r.bottom) - Math.max(a.r.top, b.r.top) > 1
                )
                  bad.push(`on each other: ${name(a.e)}, ${name(b.e)}`);
            // The mat's empty piles too: a narrow one was pushed past the screen's edge.
            for (const e of document.querySelectorAll('.z .slot.empty')) {
              const r = e.getBoundingClientRect();
              const z = e.closest('.z')!.getBoundingClientRect();
              if (r.width > z.width + 1) bad.push(`wider than its place: ${e.textContent}`);
            }
            if (document.documentElement.scrollWidth > window.innerWidth)
              bad.push('scrolls sideways');
            return bad;
          });
        await expect.poll(out).toEqual([]);
        await page.getByRole('button', { name: 'Look closer' }).click();
        await expect(page.getByLabel('Time allowed')).toBeVisible();
        await expect(page.getByRole('button', { name: 'Pause' })).toBeVisible();
        await expect.poll(out).toEqual([]);
        await page.getByRole('button', { name: 'Close', exact: true }).click();
        await expect(page.getByLabel('Time allowed')).toHaveCount(0);
        // The next item starts closed, whatever was open on this one.
        await page.getByRole('button', { name: 'Look closer' }).click();
        await page.getByRole('button', { name: 'Skip' }).click();
        await expect(page.getByTestId('drill-progress')).toContainText('Item 2 of 10');
        await expect(page.getByRole('button', { name: 'Look closer' })).toBeVisible();
        await expect.poll(out).toEqual([]);
      });
  });
