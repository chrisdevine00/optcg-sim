/**
 * The deck preview (owner, 2026-12-04): a deck before it is chosen, with its cards
 * and the count of each, from Watch, the Decks page and a Meta guide; and deck names that
 * say what a list is built for.
 */
import { expect, test } from '@playwright/test';
import { serveArt } from './game-support.ts';
import { axe } from './m9-support.ts';

test('Watch: a meta list is named for what it is built for, and previews with its cards', async ({
  page,
}, info) => {
  await serveArt(page);
  await page.goto('./watch?a=OP17-039-rocks%231');
  await page.getByRole('button', { name: 'Go through the details' }).click({ timeout: 20_000 });
  // The list picker names builds, not only events.
  const options = page.locator('select[name="a-list"] option');
  await expect(options).toHaveCount(3);
  for (const text of await options.allTextContents()) expect(text).not.toMatch(/^List \d/);

  const open = page.getByRole('button', { name: /^Preview this deck \(Side A’s deck\)/ });
  await open.click();
  const preview = page.getByRole('dialog', { name: /^Rocks\.D\.Xebec/ });
  await expect(preview.getByRole('button', { name: 'Close' }).first()).toBeFocused();
  await expect(preview.getByTestId('pv-facts')).toContainText('Characters');

  // The list: every different card once, and the counts add up to the deck.
  const rows = preview.locator('.pv-row');
  await expect(rows.first()).toBeVisible();
  const counts = await preview.locator('.pv-n').allTextContents();
  expect(counts.reduce((s, c) => s + Number(c.replace(/\D/g, '')), 0)).toBe(50);
  await axe(page, info, 'deck-preview-list');

  // A card opens the inspector; closing it leaves the preview open, on the same tile.
  await rows.first().click();
  const inspector = page
    .getByRole('dialog')
    .filter({ has: page.locator('#inspector-title') })
    .last();
  await expect(page.getByText('in this deck')).toBeVisible();
  await expect(inspector).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(page.locator('#inspector-title')).toHaveCount(0);
  await expect(preview).toBeVisible();
  await expect(rows.first()).toBeFocused();

  // Closing the preview gives the focus back.
  await page.keyboard.press('Escape');
  await expect(preview).toBeHidden();
  await expect(open).toBeFocused();
});

test('the Decks page and a Meta guide offer the preview', async ({ page }) => {
  await serveArt(page);
  await page.goto('decks');
  await expect(
    page.getByRole('button', { name: 'Preview: Franky · Standard', exact: true }),
  ).toBeVisible();
  await page
    .locator('.deck-tile[data-deck="OP17-039-rocks#1"]')
    .getByRole('button', { name: /^Preview: / })
    .click();
  const preview = page.getByRole('dialog');
  await expect(preview.getByTestId('pv-facts')).toContainText('Characters');
  // A meta list says how it differs from the Leader's other lists.
  await expect(preview.locator('.pv-more')).toContainText(/this Leader’s other lists|only list/);
  await page.keyboard.press('Escape');

  await page.goto('meta/OP17-039');
  await page
    .getByRole('button', { name: /^Preview: Rocks\.D\.Xebec · / })
    .first()
    .click();
  await expect(page.getByRole('dialog').getByTestId('pv-facts')).toContainText('Characters');
});
