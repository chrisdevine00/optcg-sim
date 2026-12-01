/**
 * Card backs (owner, 2026-11-30): face-down cards show the official backs shipped with the app,
 * preloaded at start. In Settings the player can put their own image in place of either; that
 * image is stored in this browser only.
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

test('the official card backs are the default, preloaded; your own image replaces one, and can be undone', async ({
  page,
}) => {
  // By default: the shipped backs, on the board and preloaded in the page head.
  await startGame(page, 'scenario=late&seed=7&speed=step');
  expect(await bg('.board .z .back')(page)).toMatch(/card-backs\/card\.webp"\)$/);
  expect(await bg('.opphand .back')(page)).toMatch(/card-backs\/card\.webp"\)$/);
  expect(await bg('.dondeck .tok')(page)).toMatch(/card-backs\/don\.webp"\)$/);
  expect(
    await page
      .locator('link[rel="preload"][as="image"]')
      .evaluateAll((ls) => ls.map((l) => (l as HTMLLinkElement).href.split('/').pop())),
  ).toEqual(['card.webp', 'don.webp', 'don-front.webp']);
  // A DON!! card in the cost area shows the official front; a rested one is the same card turned.
  expect(await bg('.costarea .tok:not(.r)')(page)).toMatch(/card-backs\/don-front\.webp"\)$/);
  // The files are really served, as images.
  for (const f of ['card.webp', 'don.webp', 'don-front.webp']) {
    const res = await page.request.get(`./card-backs/${f}`);
    expect(res.status()).toBe(200);
    expect(res.headers()['content-type']).toContain('image/webp');
  }

  await page.goto('./settings');
  const card = page.getByLabel(/^Card back/);
  const don = page.getByLabel(/^DON!! card back/);
  // Each kind shows the back in use: the official one until an image is picked.
  await expect(page.locator('.set-back img')).toHaveCount(3);
  await expect(page.locator('.set-back img[data-own]')).toHaveCount(0);
  await card.setInputFiles({ name: 'back.png', mimeType: 'image/png', buffer: PNG });
  await expect(page.locator('.set-back img[data-own]')).toHaveCount(1);
  await don.setInputFiles({ name: 'don.png', mimeType: 'image/png', buffer: PNG });
  await expect(page.locator('.set-back img[data-own]')).toHaveCount(2);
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
  await page.getByRole('button', { name: 'Use the official one for Card back' }).click();
  await page.getByRole('button', { name: 'Use the official one for DON!! card back' }).click();
  await expect(page.locator('.set-back img[data-own]')).toHaveCount(0);
  expect(await page.evaluate(() => window.localStorage.getItem('optcg.cardBacks.v1'))).toBeNull();
  await startGame(page, 'scenario=late&seed=7&speed=step');
  expect(await bg('.board .z .back')(page)).toMatch(/card-backs\/card\.webp"\)$/);
  expect(await bg('.dondeck .tok')(page)).toMatch(/card-backs\/don\.webp"\)$/);
});
