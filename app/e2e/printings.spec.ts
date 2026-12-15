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
  const open = page.getByRole('button', { name: /choose the art of Rocks/ }).first();
  await expect(open).toHaveText('Art 1/2');
  await open.click();
  const dialog = page.getByRole('dialog');
  await expect(dialog.locator('.printing')).toHaveCount(2);
  await dialog.getByRole('button', { name: /^Alternate Art/ }).click();
  await dialog.getByRole('button', { name: 'Use in this deck' }).click();
  await expect(dialog.getByRole('button', { name: 'In this deck' })).toBeDisabled();
  await axe(page, info, 'printings');
  await page.keyboard.press('Escape');
  await expect(open).toBeFocused();
  await expect(open).toHaveText('Art 2/2');
  await page.goto('decks');
  await expect(page.locator('[data-deck="saved:prints"] .face img')).toHaveAttribute(
    'src',
    /OP17-039_p1_/,
  );
});

test('“Use everywhere” draws that printing in the card browser, after a reload too', async ({
  page,
}) => {
  await serveArt(page);
  await page.goto('cards?card=OP18-118');
  const dialog = page.getByRole('dialog');
  await expect(dialog.getByRole('button', { name: 'Used everywhere' })).toBeDisabled();
  await dialog.locator('.printing').nth(1).click();
  await dialog.getByRole('button', { name: 'Use everywhere' }).click();
  await page.reload();
  await expect(page.getByRole('dialog').locator('.printing').nth(1)).toHaveAttribute(
    'aria-pressed',
    'true',
  );
  await page.getByRole('dialog').locator('.printing').first().click();
  await page.getByRole('dialog').getByRole('button', { name: 'Use everywhere' }).click();
  expect(await page.evaluate(() => localStorage.getItem('optcg.art.v1'))).toBe('{}');
});
