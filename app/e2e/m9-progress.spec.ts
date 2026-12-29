/**
 * M9 WP6: Learn and Progress by keyboard, storage and axe. The hub's heading takes focus, a lesson
 * with no drill can be marked read and the mark survives a reload, seeded drill sessions show on the
 * Progress page (chart and its table) and the recommendation says what it is built from; axe runs on
 * each screen.
 */
import { expect, test, type Page } from '@playwright/test';
import { axe, noArt } from './m9-support.ts';

test.beforeEach(async ({ page }) => {
  await noArt(page);
});

/** Writes `progress.v1` straight into the app's IndexedDB, as a drill shell would have. */
async function seed(page: Page, value: unknown) {
  await page.goto('learn');
  await expect(page.getByTestId('play')).toBeVisible();
  await page.evaluate(
    (v) =>
      new Promise<void>((resolve, reject) => {
        const open = indexedDB.open('optcg-sim');
        open.onerror = () => reject(open.error);
        open.onsuccess = () => {
          const db = open.result;
          const tx = db.transaction('progress', 'readwrite');
          tx.objectStore('progress').put(v, 'v1');
          tx.oncomplete = () => {
            db.close();
            resolve();
          };
          tx.onerror = () => reject(tx.error);
        };
      }),
    value,
  );
}

const heading = (page: Page) => page.locator('#page-title');

test('Learn: the next lesson first, 27 lessons in 4 stages in the list, and their text', async ({
  page,
}, info) => {
  await page.goto('learn');
  await expect(heading(page)).toBeFocused();
  await expect(heading(page)).toHaveText(/^Lesson 1, Zones and setup\./);
  await expect(page.getByTestId('play')).toHaveAttribute('href', /\/tutorial/);
  await expect(page.getByTestId('learn-total')).toContainText('0 of 27 done');
  await axe(page, info, 'hub');
  await page.getByRole('button', { name: 'All lessons' }).focus();
  await page.keyboard.press('Enter');
  const panel = page.getByTestId('panel');
  await expect(panel.getByRole('group')).toHaveCount(4);
  await expect(panel.getByRole('radio')).toHaveCount(27);
  // Up and down goes through them, and the stage follows.
  await panel.getByRole('radio', { name: /^Zones and setup/ }).focus();
  await page.keyboard.press('ArrowDown');
  await expect(page.getByTestId('side-mine')).toContainText('Turn structure');
  await panel.getByRole('radio', { name: /^Counter or take/ }).focus();
  await page.keyboard.press('Space');
  await expect(page).toHaveURL(/\/learn\/L10-counter-or-take$/);
  await page.keyboard.press('Escape');
  await page.getByRole('button', { name: 'Read about it' }).click();
  await expect(page.getByTestId('lesson-scenes').locator('li')).toHaveCount(2);
  await expect(page.getByRole('link', { name: 'Drill: Counter or take it' })).toBeVisible();
  await expect(page.getByText(/Pass it with 8 of 10/)).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Worked examples' })).toBeVisible();
  await axe(page, info, 'lesson-drill');
});

test('a lesson with nothing to play: read by keyboard, kept in the list and after a reload', async ({
  page,
}, info) => {
  await page.goto('learn/L13-turn-order');
  await expect(heading(page)).toBeFocused();
  await page.getByTestId('play').focus();
  await page.keyboard.press('Enter');
  const got = page.getByRole('button', { name: 'Got it' });
  await got.focus();
  await page.keyboard.press('Enter');
  await expect(page).toHaveURL(/\/learn\/L13-turn-order\/done$/);
  await expect(page.getByTestId('learn-total')).toContainText('1 of 27');
  await expect(page.getByTestId('play')).toBeFocused();
  await axe(page, info, 'lesson-read');
  const row = page.locator('[data-lesson="L13"]');
  await page.goto('learn');
  await page.getByRole('button', { name: 'All lessons' }).click();
  await expect(row).toContainText('Read');
  await page.reload();
  await expect(row).toContainText('Read');
  // It can be taken back.
  await page.goto('learn/L13-turn-order');
  await page.getByRole('button', { name: 'Read about it' }).click();
  await page.getByRole('button', { name: 'Undo' }).click();
  await expect(got).toBeVisible();
});

test('a rules lesson links Show me to its demo', async ({ page }) => {
  await page.goto('learn/L05-block-and-counter');
  await page.getByRole('button', { name: 'Read about it' }).click();
  await expect(page.getByRole('heading', { name: 'Show me' })).toBeVisible();
  const demo = page.getByRole('link', { name: /Block first, Counter after/ });
  await expect(demo).toHaveAttribute('href', /\/rules\/block-before-counter\/show$/);
});

test('progress with nothing yet: the course comes first, honestly', async ({ page }, info) => {
  await page.goto('progress');
  await expect(page.getByRole('heading', { level: 1, name: 'Progress' })).toBeFocused();
  await expect(
    page.getByText('Not enough games yet: next in the course is Zones and setup.'),
  ).toBeVisible();
  await expect(page.getByRole('link', { name: 'Start the lesson' })).toHaveAttribute(
    'href',
    /\/learn\/L01/,
  );
  await expect(
    page.locator('.pg-drill', { hasText: 'Counter or take it' }).getByText('Not played yet'),
  ).toBeVisible();
  await expect(page.getByText('No counted games yet.')).toBeVisible();
  await axe(page, info, 'progress-empty');
});

test('progress with drill sessions: the chart has a table, and exporting progress only downloads', async ({
  page,
}, info) => {
  const at = (n: number) => `2026-11-2${n}T10:00:00.000Z`;
  const s = (id: string, n: number, correct: number, day: number, factor: number | null) => ({
    id,
    drill: 'counter',
    lesson: 'L10-counter-or-take',
    at: at(day),
    n,
    correct,
    shown: 0,
    factor,
    itemIds: Array.from({ length: n }, (_, i) => `c${i}`),
  });
  await seed(page, {
    v: 1,
    lessons: {},
    sessions: [
      s('a', 10, 5, 1, null),
      s('b', 10, 8, 2, null),
      { ...s('c', 10, 9, 3, 1), timedOk: 9 },
    ],
  });
  await page.goto('progress');
  await expect(page.getByRole('heading', { level: 1, name: 'Progress' })).toBeFocused();
  const table = page.getByText('Counter or take it sessions as a table');
  await expect(table).toBeVisible();
  await table.click();
  await expect(page.getByRole('cell', { name: 'Timed at 100%' })).toBeVisible();
  await expect(page.getByRole('cell', { name: '9 of 10', exact: true })).toBeVisible();
  await expect(
    page.getByRole('link', { name: /^Counter or take.*passed \(timed\)/i }),
  ).toBeVisible();
  await axe(page, info, 'progress-sessions', true);
  const [dl] = await Promise.all([
    page.waitForEvent('download'),
    page.getByRole('button', { name: 'Export progress only' }).click(),
  ]);
  expect(dl.suggestedFilename()).toMatch(/^optcg-sim-progress-\d{4}-\d{2}-\d{2}\.json$/);
  const body = JSON.parse(
    await (await import('node:fs/promises')).readFile((await dl.path())!, 'utf8'),
  ) as {
    games: unknown[];
    progress: { v1: { sessions: unknown[] } };
  };
  expect(body.games).toEqual([]);
  expect(body.progress.v1.sessions).toHaveLength(3);
});
