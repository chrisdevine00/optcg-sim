/**
 * Slice 12 (owner's design revisions, 2026-12-09): Train reads as a plan with steps and leads to
 * the hard matchup pages; the app shows where you are; a mulligan hand's cards can be read before
 * deciding; Settings leads with Hands-on table and says why each setting matters.
 */
import { expect, test, type Page } from '@playwright/test';
import { serveArt } from './game-support.ts';
import { axe } from './m9-support.ts';

const answered = (page: Page) =>
  page.addInitScript(() => {
    if (!localStorage.getItem('optcg.welcome.v1'))
      localStorage.setItem('optcg.welcome.v1', JSON.stringify('know-rules'));
  });

test('Train from Home: the app shows where you are, and a hard matchup is one click away', async ({
  page,
}, info) => {
  await serveArt(page);
  await answered(page);
  await page.goto('./');
  await page.getByTestId('home-main').getByRole('link', { name: 'Train this deck' }).click();
  await expect(page).toHaveURL(/\/train\/franky-base$/);
  // Where you are: the nav keeps Play current, and the page says Home › Train › this deck.
  await expect(
    page.getByRole('navigation', { name: 'Main' }).locator('[aria-current="page"]'),
  ).toHaveText('Play');
  const crumbs = page.getByRole('navigation', { name: 'Breadcrumb' });
  await expect(crumbs.getByRole('link', { name: 'Home' })).toBeVisible();
  await expect(crumbs.getByRole('link', { name: 'Train' })).toHaveAttribute('href', /\/train$/);
  await expect(crumbs.locator('[aria-current="page"]')).toHaveText('Franky · Standard');
  // The plan is numbered steps, each with its action.
  const steps = page.locator('.train-path > li');
  await expect(steps).toHaveCount(5);
  for (const step of await steps.all())
    expect(await step.locator('.train-step-a a').count()).toBeGreaterThan(0);
  await axe(page, info, 'train-plan');
  // One click to a hard matchup's page.
  const hard = page.getByTestId('train-hard').getByRole('link').first();
  await expect(hard).toBeInViewport();
  await hard.click();
  await expect(page).toHaveURL(/\/train\/franky-base\/[A-Z0-9]+-\d+$/);
  await expect(page.locator('main')).toContainText('Hard matchup');
});

test('mulligan drill: any card of the hand can be read before deciding', async ({ page }, info) => {
  await serveArt(page);
  await page.goto('drills/mulligan?archetype=OP18-021-franky&deck=training%3Afranky-base');
  await page.getByRole('button', { name: 'Start' }).click();
  const cards = page.locator('.drill-hand .drill-card-btn');
  await expect(cards).toHaveCount(5, { timeout: 20_000 });
  await axe(page, info, 'mulligan-hand');
  const names: string[] = [];
  for (let i = 0; i < 5; i++) {
    const card = cards.nth(i);
    await card.click();
    const dialog = page.getByRole('dialog');
    await expect(dialog).toBeVisible();
    await expect(dialog).toContainText(`${i + 1} of 5`);
    names.push((await dialog.getByRole('heading').first().textContent()) ?? '');
    await page.keyboard.press('Escape');
    await expect(dialog).toHaveCount(0);
    // Focus returns to the card, and the item is still waiting for an answer.
    await expect(card).toBeFocused();
  }
  expect(names.every((n) => n.length > 0)).toBe(true);
  await expect(page.getByRole('button', { name: /^Keep/ })).toBeEnabled();
  await page.getByRole('button', { name: /^Keep/ }).click();
  await expect(page.locator('.drill-hand')).toHaveCount(0);
});

test('Settings: Hands-on table comes first, with sections to jump to and a reason for each setting', async ({
  page,
}, info) => {
  await page.goto('settings');
  const jump = page.getByRole('navigation', { name: 'Settings sections' });
  await expect(jump.getByRole('link')).toHaveText([
    'Playing',
    'Look',
    'Coach',
    'Main deck',
    'Your data',
    'About',
  ]);
  // Hands-on table is the first setting on the page, on screen at load.
  const first = page.locator('main fieldset').first();
  await expect(first.locator('legend')).toHaveText('Hands-on table');
  await expect(first).toBeInViewport({ ratio: 1 });
  await expect(page.locator('#set-table-hint')).toContainText('habits a real table needs');
  // Every setting group says why it matters, in a line of its own.
  for (const id of [
    'set-table-hint',
    'set-faces-hint',
    'set-fx-hint',
    'set-hints-hint',
    'set-backs-hint',
    'set-main-hint',
  ])
    await expect(page.locator(`#${id}`)).not.toBeEmpty();
  // The marks are 20 px and drawn in the text color, not the browser's dark default.
  const mark = await first
    .locator('input[type="radio"]')
    .first()
    .evaluate((el) => {
      const cs = getComputedStyle(el);
      return { w: el.getBoundingClientRect().width, a: cs.appearance };
    });
  expect(mark.w).toBe(20);
  expect(mark.a).toBe('none');
  await first.getByLabel('By hand').check();
  await expect(first.getByLabel('By hand')).toBeChecked();
  await jump.getByRole('link', { name: 'Coach' }).click();
  await expect(page.locator('#set-coach')).toBeInViewport();
  await axe(page, info, 'settings-slice12');
});
