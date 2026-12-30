/** Every English printing, in decks, everywhere, and out of packs (owner, 2026-12-15). */
import { expect, test } from '@playwright/test';
import { serveArt } from './game-support.ts';
import { axe } from './m9-support.ts';

const deck = {
  id: 'saved:prints',
  name: 'Printings',
  leader: 'OP17-039',
  main: ['OP17-040', 'OP17-040', 'OP07-047'],
  format: 'standard',
  art: {},
  updatedAt: '2026-12-15T00:00:00.000Z',
};

test('a deck’s printing is chosen from all of them, and drawn in the deck list', async ({
  page,
}, info) => {
  await serveArt(page);
  await page.goto('decks');
  await page.evaluate((d) => localStorage.setItem('optcg.decks.v1', JSON.stringify([d])), deck);
  await page.goto('decks/prints');
  const open = page.getByRole('button', { name: /^Leader: Rocks/ });
  await open.click();
  const dialog = page.getByRole('dialog');
  await expect(dialog.locator('.printing')).toHaveCount(2);
  // A press on a version uses it, in this deck, and says which it is.
  const other = dialog.getByRole('button', { name: /^Alternate Art/ });
  await other.click();
  await expect(other).toHaveAttribute('aria-pressed', 'true');
  await expect(dialog.locator('.printings-name')).toContainText('Alternate Art');
  await axe(page, info, 'printings');
  await page.keyboard.press('Escape');
  await expect(open).toBeFocused();
  await page.goto('decks');
  await expect(page.locator('[data-deck="saved:prints"] .face img')).toHaveAttribute(
    'src',
    /OP17-039_p1_/,
  );
});

test('“Use in every deck” draws that version everywhere, after a reload too', async ({ page }) => {
  await serveArt(page);
  await page.goto('decks');
  await page.evaluate((d) => localStorage.setItem('optcg.decks.v1', JSON.stringify([d])), deck);
  await page.goto('decks/prints');
  await page.getByRole('button', { name: /^Leader: Rocks/ }).click();
  const dialog = page.getByRole('dialog');
  await expect(dialog.getByRole('button', { name: 'Use in every deck' })).toHaveCount(0);
  await dialog.getByRole('button', { name: /^Alternate Art/ }).click();
  await dialog.getByRole('button', { name: 'Use in every deck' }).click();
  await expect(dialog.getByText('In every deck')).toBeVisible();
  await page.goto('cards?card=OP17-039');
  await expect(page.locator('.printing[aria-pressed="true"]')).toHaveAccessibleName(
    /^Alternate Art/,
  );
});

test('in the card browser a press on a version is enough, and the first one takes it back', async ({
  page,
}) => {
  await serveArt(page);
  await page.goto('cards?card=OP18-118');
  const versions = page.getByRole('dialog').locator('.printing');
  await expect(versions.first()).toHaveAttribute('aria-pressed', 'true');
  await versions.nth(1).click();
  await page.reload();
  await expect(versions.nth(1)).toHaveAttribute('aria-pressed', 'true');
  await versions.first().click();
  expect(await page.evaluate(() => localStorage.getItem('optcg.art.v1'))).toBe('{}');
});
