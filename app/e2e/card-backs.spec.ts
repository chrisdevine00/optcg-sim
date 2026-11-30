/**
 * "Card backs" (owner, 2026-11-30): the player picks their own images for face-down cards in
 * Settings. They are stored in this browser only; with none, the board draws its own back.
 */
import { expect, test } from '@playwright/test';
import { startGame } from './game-support.ts';

const PNG = Buffer.from(
  'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNkYAAAAAYAAjCB0C8AAAAASUVORK5CYII=',
  'base64',
);
const bg = (sel: string) => (page: import('@playwright/test').Page) =>
  page
    .locator(sel)
    .first()
    .evaluate((el) => getComputedStyle(el).backgroundImage);

test('pick a card back and a DON!! card back in Settings; the board uses them; Remove restores ours', async ({
  page,
}) => {
  await page.goto('./settings');
  const card = page.getByLabel(/^Card back/);
  const don = page.getByLabel(/^DON!! card back/);
  await card.setInputFiles({ name: 'back.png', mimeType: 'image/png', buffer: PNG });
  await expect(page.locator('.set-back img')).toHaveCount(1);
  await don.setInputFiles({ name: 'don.png', mimeType: 'image/png', buffer: PNG });
  await expect(page.locator('.set-back img')).toHaveCount(2);
  // Stored in this browser only, as images.
  const stored = await page.evaluate(() =>
    JSON.parse(window.localStorage.getItem('optcg.cardBacks.v1') ?? '{}'),
  );
  expect(stored.card).toMatch(/^data:image\//);
  expect(stored.don).toMatch(/^data:image\//);
  // Not an image: said so, nothing stored for it.
  await card.setInputFiles({ name: 'x.txt', mimeType: 'text/plain', buffer: Buffer.from('no') });
  await expect(page.getByRole('status').filter({ hasText: 'not an image' })).toHaveCount(1);

  await startGame(page, 'scenario=late&seed=7&speed=step');
  expect(await bg('.board .z .back')(page)).toMatch(/^url\("data:image\//);
  expect(await bg('.opphand .back')(page)).toMatch(/^url\("data:image\//);
  expect(await bg('.dondeck .tok')(page)).toMatch(/^url\("data:image\//);

  await page.goto('./settings');
  await page.getByRole('button', { name: 'Remove Card back' }).click();
  await page.getByRole('button', { name: 'Remove DON!! card back' }).click();
  await expect(page.locator('.set-back img')).toHaveCount(0);
  expect(await page.evaluate(() => window.localStorage.getItem('optcg.cardBacks.v1'))).toBeNull();
  await startGame(page, 'scenario=late&seed=7&speed=step');
  expect(await bg('.board .z .back')(page)).not.toMatch(/data:image/);
  expect(await bg('.dondeck .tok')(page)).not.toMatch(/data:image/);
});
