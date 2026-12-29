/**
 * The friends page in a build with no friends server, which is what CI and every fork build: it says
 * so, asks nobody, and a group link still leaves the address bar at once. For everyone who never
 * joined a group, nothing else changes. (With a server: playwright.friends.config.ts.)
 */
import { expect, test, type Page } from '@playwright/test';
import { serveArt } from './game-support.ts';
import { axe } from './m9-support.ts';

const KEY = 'optcg.friends';
const kept = (page: Page) => page.evaluate((k) => localStorage.getItem(k), KEY);
/** The way there, on Home under Other ways to play. */
const way = async (page: Page) => {
  await page.goto('./');
  await page.getByRole('button', { name: 'Other ways to play' }).click();
  return page.getByRole('link', { name: 'Play a friend' });
};

test('without a server the page says so, and connects to nothing', async ({ page }, info) => {
  const sockets: string[] = [];
  page.on('websocket', (ws) => sockets.push(ws.url()));
  await page.goto('friends');
  await expect(page.getByRole('heading', { level: 1, name: 'Friends' })).toBeVisible();
  await expect(page.getByRole('main')).toContainText(
    "Friend play isn't available right now. Try again later.",
  );
  await axe(page, info, 'friends-none');
  await page.goto('friends/game/none');
  await expect(page.getByRole('main')).toContainText(
    "Friend play isn't available right now. Try again later.",
  );
  expect(sockets).toEqual([]);
});

test('Settings has no way to a page that could only say no', async ({ page }) => {
  await page.goto('settings');
  await expect(page.getByRole('heading', { level: 1, name: 'Settings' })).toBeVisible();
  await expect(page.getByRole('main')).not.toContainText(/friend/i);
});

test('the secret of a group link leaves the address bar and is in no title', async ({ page }) => {
  await page.goto('friends#k=made-up-for-this-test');
  await expect(page.getByRole('heading', { level: 1, name: 'Friends' })).toBeVisible();
  expect(page.url()).toMatch(/\/friends$/);
  expect(await page.title()).not.toContain('made-up');
  await expect(page.locator('body')).not.toContainText('made-up-for-this-test');
});

test('no Friends link before joining; after it one, until the data is deleted', async ({
  page,
}) => {
  await serveArt(page);
  await page.addInitScript(() =>
    localStorage.setItem('optcg.welcome.v1', JSON.stringify('know-rules')),
  );
  await expect(await way(page)).toHaveCount(0);

  await page.evaluate(
    (k) => localStorage.setItem(k, JSON.stringify({ secret: 's', token: 't', name: 'Ana' })),
    KEY,
  );
  await expect(await way(page)).toBeVisible();

  await page.goto('settings');
  await page.getByRole('button', { name: 'Delete all saved games' }).click();
  await expect(page.getByRole('main')).toContainText('This device also forgets your friends group');
  await page.getByRole('button', { name: 'Delete for good' }).click();
  await expect.poll(() => kept(page)).toBeNull();
  await expect(await way(page)).toHaveCount(0);
});
