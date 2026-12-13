/**
 * Slice 8 (owner's design revisions, 2026-12-09): Home. The main deck leads with its Leader; one
 * filled button; every control on the deck says what it does; first run shows only the question.
 */
import { expect, test } from '@playwright/test';
import { serveArt } from './game-support.ts';
import { axe } from './m9-support.ts';

const answered = (page: import('@playwright/test').Page) =>
  page.addInitScript(() => {
    if (!localStorage.getItem('optcg.welcome.v1'))
      localStorage.setItem('optcg.welcome.v1', JSON.stringify('know-rules'));
  });

test('first run shows only the question; "Just look around" answers it and shows Home', async ({
  page,
}) => {
  await serveArt(page);
  await page.goto('./');
  await expect(page.getByTestId('welcome')).toBeVisible();
  await expect(page.getByTestId('home-main')).toHaveCount(0);
  await expect(page.locator('main a')).toHaveCount(0);
  await page.getByRole('button', { name: 'Just look around' }).click();
  await expect(page.getByTestId('home-main')).toBeVisible();
  await page.reload();
  await expect(page.getByTestId('welcome')).toHaveCount(0);
});

test('the main deck leads: one filled button, the Leader, and controls that say what they do', async ({
  page,
}, info) => {
  await serveArt(page);
  await answered(page);
  await page.goto('./');
  const card = page.getByTestId('home-main');
  await expect(card.getByRole('heading', { level: 2, name: 'Franky · Standard' })).toBeVisible();
  // One call to action on the page, and it names the deck it plays against.
  await expect(page.locator('main .btn.primary')).toHaveCount(1);
  await expect(card.getByRole('button', { name: /^Play against / })).toBeVisible();
  await expect(card.getByRole('link', { name: 'Train this deck' })).toBeVisible();
  await expect(card.getByRole('link', { name: 'Choose another opponent' })).toHaveAttribute(
    'href',
    /\/play$/,
  );
  await expect(card.getByRole('link', { name: 'Change main deck' })).toHaveAttribute(
    'href',
    /\/settings#set-main$/,
  );
  // The Leader's art is on the page.
  await expect(card.locator('.home-leader-card .face')).toBeVisible();
  await axe(page, info, 'home-slice8');

  // The list can be seen from here.
  await card.getByRole('button', { name: /^See the list/ }).click();
  const dialog = page.getByRole('dialog');
  await expect(dialog).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(dialog).toHaveCount(0);

  // A variation of the deck can be picked: it becomes the main deck.
  await card.getByLabel('Variation').selectOption('training:franky-gp');
  await expect(card.getByRole('heading', { level: 2 })).toHaveText('Franky · Sanji Blocker tech');
  await page.goto('./play');
  await expect(page.getByTestId('setup-row-mine')).toHaveAttribute(
    'data-value',
    'training:franky-gp',
  );

  // "Edit a copy" opens the deck builder on a copy; the shipped list is untouched.
  await page.goto('./');
  await page.getByTestId('home-main').getByRole('button', { name: 'Edit a copy' }).click();
  await expect(page).toHaveURL(/\/decks\/[^/:]+$/);
  // The copy is open in the builder (it once opened "Deck not found").
  await expect(page.locator('input[value="Franky · Sanji Blocker tech (copy)"]')).toBeVisible();
});
