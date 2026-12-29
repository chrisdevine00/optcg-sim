/**
 * M11 Track C drills: "Practise with Franky" on the Meta guide opens the drills hub filtered to that
 * Leader (`?leader=OP18-021`), every drill start screen carries it as the archetype, and every drill
 * runs only items where it is the player's Leader. Keyboard only, axe on each screen.
 */
import { expect, test } from '@playwright/test';
import { axe, noArt } from './m9-support.ts';

const FRANKY = 'OP18-021-franky';

test.beforeEach(async ({ page }) => {
  await noArt(page);
});

test('Franky guide to the filtered drills hub, start screens and runs, by keyboard', async ({
  page,
}, info) => {
  await page.goto('meta/OP18-021');
  const practise = page.getByRole('link', { name: 'Practice with Franky' });
  await expect(practise).toHaveAttribute('href', /\/drills\?leader=OP18-021$/);
  await practise.focus();
  await page.keyboard.press('Enter');
  await expect(page).toHaveURL(/drills\?leader=OP18-021$/);
  await expect(page.getByRole('heading', { level: 1, name: 'Drills' })).toBeFocused();
  await expect(page.getByTestId('drill-only')).toContainText('With Franky');
  await axe(page, info, 'm11d-hub');
  // Every drill keeps the Leader's archetype.
  for (const name of [
    'Mulligan trainer',
    'Lethal puzzles',
    'DON!! allocation',
    'Counter or take it',
  ]) {
    await page.getByRole('radio', { name: new RegExp(`^${name}`) }).focus();
    await page.keyboard.press('Space');
    await expect(page.getByTestId('side-mine')).toContainText(name);
    await expect(page.getByTestId('play')).toHaveAttribute('href', new RegExp(FRANKY));
  }

  await page.getByRole('button', { name: 'Options' }).focus();
  await page.keyboard.press('Enter');
  await expect(page.getByLabel('Deck type')).toHaveValue(FRANKY);
  // M11C-R8: the three Luffy Leaders are told apart by colour, as on the Meta tiles.
  await expect(
    page.getByLabel('Deck type').locator('option', { hasText: 'Luffy (Green/Purple)' }),
  ).toHaveCount(1);
  await axe(page, info, 'm11d-start');
  const start = page.getByTestId('play');
  await start.focus();
  await page.keyboard.press('Enter');
  await expect(page).toHaveURL(new RegExp(`drills/counter/run\\?.*archetype=${FRANKY}`));
});

for (const drill of ['mulligan', 'lethal', 'counter', 'don'] as const)
  for (const [leader, name] of [
    ['OP18-021', 'Franky'],
    ['EB02-010', 'Luffy'],
  ] as const)
    test(`${drill} runs for ?leader=${leader} (${name})`, async ({ page }, info) => {
      await page.goto(`drills/${drill}/run?source=bank&count=5&sid=e2e-m11d&leader=${leader}`);
      await expect(page.getByTestId('drill-progress')).toContainText('Item 1 of 5', {
        timeout: 60_000,
      });
      if (drill === 'mulligan') {
        await page.getByRole('button', { name: /^Keep/ }).click();
        await expect(
          page
            .getByText(new RegExp(`From the ${name === 'Luffy' ? 'Luffy GP' : name} guide`))
            .first(),
        ).toBeVisible();
      }
      await axe(page, info, `m11d-${drill}-${leader}`);
    });

test('a Leader with no items says so', async ({ page }) => {
  await page.goto('drills/mulligan/run?source=bank&count=5&sid=e2e-m11d&leader=OP05-098');
  await expect(page.getByText('No sourced mulligan rule for this deck yet.')).toBeVisible();
});
