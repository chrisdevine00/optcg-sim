/**
 * M6 deck builder (flows F17): import a tournament list, see it pass, export it unchanged, break it
 * and see why, keep it across a reload, then play with it. Setup and the builder share one check.
 */
import { expect, test } from '@playwright/test';
import { serveArt } from './game-support.ts';
import { deckCheck, deckMenu, importDeck, legalDeck, newDeck } from './support/builder.ts';

const ROCKS = [
  '1 OP17-039',
  '3 OP08-051',
  '4 OP17-040',
  '1 OP17-042',
  '3 OP17-044',
  '4 OP17-045',
  '4 OP17-046',
  '4 OP17-048',
  '4 OP17-049',
  '3 OP17-050',
  '4 OP17-052',
  '4 OP17-054',
  '4 OP17-055',
  '4 OP17-056',
  '4 OP17-118',
].join('\n');

test.describe('M6: deck builder', () => {
  test.beforeEach(async ({ page }) => {
    await serveArt(page);
  });

  test('imports a tournament list, passes every check, exports it unchanged', async ({ page }) => {
    const errors: string[] = [];
    page.on('pageerror', (e) => errors.push(e.message));
    await importDeck(page, ROCKS);
    await legalDeck(page);
    await expect(deckCheck(page)).toContainText('Legal in Standard');
    await deckMenu(page, 'Export');
    await page.getByLabel('4xOP01-016').check();
    const out = await page.locator('#export-text').inputValue();
    expect(out).toBe(ROCKS.replace(/^(\d+) /gm, '$1x'));
    await page.getByRole('button', { name: 'Close' }).click();
    expect(errors).toEqual([]);
  });

  test('an import with an unknown ID suggests the card its name matches', async ({ page }) => {
    await newDeck(page);
    await deckMenu(page, 'Import a list');
    await page.locator('#import-text').fill('1xOP17-039\n4 OP17-999 Charlotte Linlin');
    await expect(page.getByRole('button', { name: /^Import 0 cards$/ })).toBeDisabled();
    await expect(page.getByText('Fix or drop line 2 first')).toBeVisible();
    await page.getByRole('button', { name: 'Use OP17-049' }).click();
    await expect(page.locator('#import-text')).toHaveValue('1xOP17-039\n4xOP17-049');
    await expect(page.getByRole('button', { name: 'Import 4 cards' })).toBeEnabled();
  });

  test('+ stops at four; a list with five fails with its rule, Play says why, and the face-off agrees', async ({
    page,
  }) => {
    await importDeck(page, ROCKS);
    const row = page.locator('.b-rows li', { hasText: 'Charlotte Linlin' }).first();
    await expect(row.getByRole('button', { name: /^Add one / })).toHaveAttribute(
      'aria-disabled',
      'true',
    );
    await importDeck(page, ROCKS.replace('4 OP17-040', '5 OP17-040'));
    const check = deckCheck(page);
    await expect(check).toContainText('51 of 50 Take out 1');
    await expect(check).toContainText('5 copies of OP17-040; the limit is 4 per card number');
    // Play stays in reach of the keyboard, says why it cannot, and goes to the reason.
    const play = page.locator('#main').getByRole('link', { name: 'Play', exact: true });
    await expect(play).toHaveAttribute('aria-disabled', 'true');
    await play.click({ force: true });
    await expect(check).toBeFocused();
    // The deck is saved: it survives a reload, and the face-off refuses to start with it.
    const url = page.url();
    await page.reload();
    await expect(deckCheck(page)).toContainText('5 copies of OP17-040');
    const id = url.split('/decks/')[1]!;
    await page.goto(`./play?p1=saved:${id}&opp=rookie`);
    await expect(page.getByTestId('deck-problems-mine')).toHaveText(
      '51 cards: the deck needs exactly 50 (remove 1). And 1 more.',
    );
    await expect(page.getByRole('link', { name: 'Fix it' })).toHaveAttribute(
      'href',
      new RegExp(`/decks/${id}$`),
    );
    await expect(page.getByTestId('play')).toBeDisabled();
  });

  test('keyboard: / focuses search; + and − on a card change its copies', async ({ page }) => {
    await importDeck(page, ROCKS);
    await page.locator('body').press('/');
    await expect(page.locator('#deck-search')).toBeFocused();
    await page.locator('#deck-search').fill('OP17-040');
    await page.locator('.b-card').first().focus();
    await page.keyboard.press('-');
    await expect(page.getByRole('status').filter({ hasText: 'Removed' })).toContainText('49');
    await expect(deckCheck(page)).toContainText('Add 1 more');
    await page.keyboard.press('+');
    await legalDeck(page);
  });

  test('Play starts a game with it', async ({ page }) => {
    test.setTimeout(90_000);
    await importDeck(page, ROCKS);
    await page.locator('#main').getByRole('link', { name: 'Play', exact: true }).click();
    await expect(page.getByTestId('side-mine')).toHaveAttribute('data-deck', /^saved:/);
    await page.getByTestId('play').click();
    await expect(page.locator('#decision')).toBeVisible({ timeout: 20_000 });
  });

  test.describe('review M6 fixes', () => {
    test('M6-2: focus stays on a control after −, last copy removed, Leader choice and dialog close', async ({
      page,
    }) => {
      await importDeck(page, ROCKS);
      const menu = page.getByRole('button', { name: 'Deck menu' });
      // − at the last copy keeps the details open, and the focus on it.
      await page.locator('#deck-search').fill('OP17-042');
      await page.locator('.b-card').first().click();
      const minus = page.locator('.cd-slot').getByRole('button', { name: /^Remove one/ });
      await minus.click();
      await expect(minus).toHaveAttribute('aria-disabled', 'true');
      await expect(minus).toBeFocused();
      await page.keyboard.press('+');
      await page.keyboard.press('Escape');
      await expect(page.locator('.b-card').first()).toBeFocused();
      // The last copy removed from the deck list: the next row has the focus.
      await page
        .locator('.b-rows li', { has: page.locator('[data-card="OP17-042"]') })
        .getByRole('button', { name: /^Remove one/ })
        .click();
      await expect(page.locator('[data-deckrow]:focus')).toHaveCount(1);
      // Import closed with Esc: focus returns to the menu, and the pasted text is kept.
      await deckMenu(page, 'Import a list');
      await expect(page.locator('#import-text')).toBeFocused();
      await page.locator('#import-text').fill('1xOP17-039');
      await page.keyboard.press('Escape');
      await expect(menu).toBeFocused();
      await deckMenu(page, 'Import a list');
      await expect(page.locator('#import-text')).toHaveValue('1xOP17-039');
      await page.keyboard.press('Escape');
      // Change Leader, then choose one: focus goes to search both times.
      await deckMenu(page, 'Change Leader');
      await expect(page.locator('#deck-search')).toBeFocused();
      await page.locator('#deck-search').fill('OP17-039');
      await page.locator('.b-card').first().click();
      await page.getByRole('button', { name: 'Choose this Leader' }).click();
      await expect(page.locator('#deck-search')).toBeFocused();
    });

    test('M6-1: a deck saved in another tab survives an edit here', async ({ page, context }) => {
      await page.goto('./play');
      await expect(page.getByRole('heading', { level: 1, name: / against / })).toBeAttached();
      const other = await context.newPage();
      await serveArt(other);
      await importDeck(other, ROCKS);
      await other.close();
      await newDeck(page);
      const n = await page.evaluate(
        () => (JSON.parse(localStorage.getItem('optcg.decks.v1') ?? '[]') as unknown[]).length,
      );
      expect(n).toBe(2);
    });

    test('M6-5: a malformed stored deck does not blank the app', async ({ page }) => {
      await page.addInitScript(() =>
        localStorage.setItem(
          'optcg.decks.v1',
          JSON.stringify([null, 7, { id: 'saved:x', main: 'nope', leader: 5 }, { name: 'no id' }]),
        ),
      );
      const errors: string[] = [];
      page.on('pageerror', (e) => errors.push(e.message));
      await page.goto('./decks');
      await expect(page.locator('.deck-card')).toHaveCount(1);
      await expect(page.locator('.deck-card')).toContainText('Choose a Leader');
      expect(errors).toEqual([]);
    });

    test('M6-4: a saved deck with an unknown card cannot start, and says why', async ({ page }) => {
      // A legal deck, but for one number that no card has.
      const main = ROCKS.split('\n')
        .slice(1)
        .flatMap((l) => Array<string>(Number(l[0])).fill(l.slice(2)));
      main[0] = 'OP99-001';
      await page.addInitScript(
        (main) =>
          localStorage.setItem(
            'optcg.decks.v1',
            JSON.stringify([
              {
                id: 'saved:bad',
                name: 'Typo deck',
                leader: 'OP17-039',
                main,
                format: 'standard',
                art: {},
                updatedAt: '2026-11-23T00:00:00Z',
              },
            ]),
          ),
        main,
      );
      await page.goto('./play?p1=saved:bad&opp=rookie');
      await expect(page.getByTestId('deck-problems-mine')).toContainText('Unknown card OP99-001');
      await expect(page.getByTestId('play')).toBeDisabled();
    });

    test('M6-13: delete asks first; Keep it and Esc return focus; Delete deck removes it', async ({
      page,
    }) => {
      await importDeck(page, ROCKS);
      const menu = page.getByRole('button', { name: 'Deck menu' });
      await deckMenu(page, 'Delete deck');
      // Focus starts on the safe choice; Esc cancels (review N-3).
      await expect(page.getByRole('button', { name: 'Keep it' })).toBeFocused();
      await page.keyboard.press('Escape');
      await expect(menu).toBeFocused();
      await deckMenu(page, 'Delete deck');
      await page.getByRole('button', { name: 'Keep it' }).click();
      await expect(menu).toBeFocused();
      await deckMenu(page, 'Delete deck');
      await page.getByRole('button', { name: 'Delete deck' }).click();
      await expect(page).toHaveURL(/\/decks$/);
      await expect(page.locator('.deck-tile').first()).toBeVisible();
      await expect(page.locator('.deck-card')).toHaveCount(0);
    });
  });
});
