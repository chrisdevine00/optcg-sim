/**
 * Decks in and out (design 2027-01-01): a list, a file, a Limitless link or our own link becomes a new
 * deck after a look at it; Share gives each of them back. What a stranger sends is refused in words.
 */
import { expect, test, type Page } from '@playwright/test';
import { serveArt } from './game-support.ts';
import { deckMenu, importDeck, legalDeck, newDeck } from './support/builder.ts';

const LIST = [
  '1xOP17-039',
  '3xOP08-051',
  '4xOP17-040',
  '1xOP17-042',
  '3xOP17-044',
  '4xOP17-045',
  '4xOP17-046',
  '4xOP17-048',
  '4xOP17-049',
  '3xOP17-050',
  '4xOP17-052',
  '4xOP17-054',
  '4xOP17-055',
  '4xOP17-056',
  '4xOP17-118',
].join('\n');
/** From Limitless's own "Copy Import Link": Zoro, 4 Nami, 2 Zoro. */
const LIMITLESS = 'my.limitlesstcg.com/builder?i=2143OP010010443OP010160243OP010250';

const save = (page: Page) => page.getByRole('button', { name: 'Save deck' });
const box = (page: Page) => page.locator('#import-text');
const saved = (page: Page) =>
  page.evaluate(
    () =>
      JSON.parse(localStorage.getItem('optcg.decks.v1') ?? '[]') as {
        name: string;
        leader: string | null;
        main: string[];
        art: Record<string, string>;
        format: string;
      }[],
  );
const openImport = async (page: Page) => {
  await page.goto('./decks');
  await page.getByRole('button', { name: 'Import', exact: true }).click();
};
const shared = async (page: Page, kind: string) => {
  await deckMenu(page, 'Share');
  await page.getByLabel(kind).check();
  const text = await page.locator('#share-text').inputValue();
  await page.getByRole('button', { name: 'Close' }).click();
  return text;
};
/** Our link, as it opens on the server under test. */
const path = (link: string) => `./decks/import${link.slice(link.indexOf('#'))}`;

// (The cards of every set load first: on a busy machine that takes longer than the usual five seconds.)
const slow = expect.configure({ timeout: 20_000 });

test.beforeEach(async ({ page }) => {
  await serveArt(page);
});

test('a list pasted on Decks is shown, named and saved as a new deck', async ({ page }) => {
  await openImport(page);
  await expect(box(page)).toBeFocused();
  await expect(save(page)).toBeDisabled();
  await box(page).fill(LIST);
  await slow(page.locator('.import-deck')).toContainText('50 cards · Legal in Standard');
  const name = page.getByRole('textbox', { name: 'Name' });
  await expect(name).toHaveValue('Rocks.D.Xebec deck');
  await name.fill('Friday Rocks');
  await save(page).click();
  await legalDeck(page);
  await expect(page.getByRole('heading', { level: 1, name: 'Friday Rocks' })).toBeVisible();
});

test('our link carries the cards, the name and the art; nothing is saved before Save deck', async ({
  page,
}) => {
  await importDeck(page, LIST);
  await page.getByRole('button', { name: /^Rename: / }).click();
  await page.getByLabel('Deck name').fill('Zoë’s deck 🏴‍☠️');
  await page.keyboard.press('Enter');
  // The Leader's next version is the deck's choice.
  await page.locator('#deck-search').fill('OP17-040');
  await page.locator('.b-card').first().focus();
  await page.keyboard.press('a');
  const link = await shared(page, 'Link to this app');
  expect(link).toContain('/optcg-sim/decks/import#d=OPD1.');
  const [was] = await saved(page);
  expect(Object.keys(was!.art)).toEqual(['OP17-040']);

  await page.evaluate(() => localStorage.removeItem('optcg.decks.v1'));
  await page.goto(path(link));
  await slow(page.getByRole('dialog')).toContainText('50 cards · Legal in Standard');
  await expect(box(page)).toHaveCount(0);
  expect(await saved(page)).toEqual([]);
  await save(page).click();
  await legalDeck(page);
  const [now] = await saved(page);
  expect(now).toMatchObject({
    name: was!.name,
    leader: was!.leader,
    main: was!.main,
    art: was!.art,
  });
  // Back does not open the link again, and the address no longer has the deck in it.
  expect(page.url()).not.toContain('#d=');

  // The same link once more is a second deck beside the first.
  await page.goto(path(link));
  await slow(page.getByRole('textbox', { name: 'Name' })).toHaveValue(`${was!.name} 2`);
  await page.getByRole('button', { name: 'Cancel' }).click();
  await expect(page).toHaveURL(/\/decks$/);
  expect(await saved(page)).toHaveLength(1);
});

test('another link opened in the same tab shows the other deck', async ({ page }) => {
  await importDeck(page, LIST);
  const one = await shared(page, 'Link to this app');
  await importDeck(page, '1xOP01-001\n4xOP01-016');
  const two = await shared(page, 'Link to this app');
  await page.goto(path(one));
  await slow(page.getByRole('dialog')).toContainText('50 cards');
  await page.evaluate((h) => (window.location.hash = h), two.slice(two.indexOf('#')));
  await slow(page.getByRole('dialog')).toContainText('4 cards · Add 46 more');
});

test('a Limitless link is read, and Share writes it back', async ({ page }) => {
  await openImport(page);
  await box(page).fill(`look at this https://${LIMITLESS}`);
  await expect(box(page)).toHaveValue('1xOP01-001\n4xOP01-016\n2xOP01-025');
  await slow(page.locator('.import-deck')).toContainText('6 cards · Add 44 more');
  await save(page).click();
  await expect(page.locator('.builder')).toBeVisible();
  expect(await shared(page, 'Limitless link')).toBe(`https://${LIMITLESS}`);
  expect(await shared(page, 'OPTCGSim')).toBe('1xOP01-001\n4xOP01-016\n2xOP01-025');
});

test('a file is chosen with a button; one that is too big is refused', async ({ page }) => {
  await openImport(page);
  await expect(page.getByRole('button', { name: 'Choose a file' })).toBeVisible();
  const file = page.getByTestId('import-file');
  await file.setInputFiles({
    name: 'rocks.txt',
    mimeType: 'text/plain',
    buffer: Buffer.from(`\uFEFF${LIST.replaceAll('\n', '\r\n')}\r\n`),
  });
  await slow(page.locator('.import-deck')).toContainText('50 cards · Legal in Standard');
  await file.setInputFiles({
    name: 'big.txt',
    mimeType: 'text/plain',
    buffer: Buffer.alloc(200_000, 'x'),
  });
  await expect(page.getByRole('alert')).toContainText('too big');
  // What was there is still there.
  await slow(page.locator('.import-deck')).toContainText('50 cards');
  await expect(save(page)).toBeEnabled();
  await file.setInputFiles({
    name: 'long.txt',
    mimeType: 'text/plain',
    buffer: Buffer.alloc(30_000, 'x'),
  });
  await expect(page.getByRole('alert')).toContainText('too much text');
  await slow(page.locator('.import-deck')).toContainText('50 cards');
});

test('another deck pasted over the first has a name of its own', async ({ page }) => {
  await openImport(page);
  await box(page).fill(LIST);
  const name = page.getByRole('textbox', { name: 'Name' });
  await name.fill('Mine');
  await box(page).fill(LIST.replace('3xOP08-051', '2xOP08-051'));
  await expect(name).toHaveValue('Mine');
  await box(page).fill('1xOP01-001\n4xOP01-016');
  await expect(name).toHaveValue('Roronoa Zoro deck');
});

test('damaged, newer, cut and unreadable addresses each say what to do', async ({ page }) => {
  await page.goto('./decks/import#d=OPD1.abcdE');
  await expect(page.getByRole('alert')).toContainText('This deck code is damaged. Copy it again.');
  await expect(save(page)).toBeDisabled();
  for (const [text, says] of [
    ['OPD2.abcdE', 'newer version of the app'],
    [LIMITLESS.slice(0, -2), 'cut short'],
    ['https://onepiece.limitlesstcg.com/decks/list/2217', 'press Copy to Sim'],
    ['https://example.com/decks/1', 'no cards in it'],
  ] as const) {
    await box(page).fill(text);
    await expect(page.getByRole('alert'), text).toContainText(says);
    await expect(save(page), text).toBeDisabled();
  }
  await box(page).fill(LIST);
  await expect(page.getByRole('alert')).toHaveCount(0);
  await expect(save(page)).toBeEnabled();
});

test('cards this app does not know are named, and left out only when the player says so', async ({
  page,
}) => {
  await openImport(page);
  await box(page).fill('1xOP01-001\n4xOP99-001\n4xOP01-016\n2xOP98-001');
  await expect(page.locator('.import-lines')).toContainText('Unknown card ID OP99-001.');
  await expect(page.getByText('Fix or drop line 2 first')).toBeVisible();
  await expect(save(page)).toBeDisabled();
  await page.getByRole('button', { name: 'Drop all 2 lines' }).click();
  await expect(box(page)).toHaveValue('1xOP01-001\n4xOP01-016');
  await expect(save(page)).toBeEnabled();
});

test('a list with no Leader can be saved; one with rotated cards is Extra Regulation', async ({
  page,
}) => {
  await openImport(page);
  await box(page).fill('4xOP17-040');
  await slow(page.locator('.import-deck')).toContainText('No Leader in this list');
  await save(page).click();
  await expect(page.locator('#deck-check')).toContainText('Choose a Leader first');
  await openImport(page);
  await box(page).fill('1xOP01-001\n4xOP01-016');
  await save(page).click();
  await expect(page.locator('.builder')).toBeVisible();
  const decks = await saved(page);
  expect(decks.map((d) => [d.leader, d.format])).toEqual([
    [null, 'standard'],
    ['OP01-001', 'extra'],
  ]);
});

test('an import from a deck that has cards makes a new deck', async ({ page }) => {
  await importDeck(page, LIST);
  const url = page.url();
  await deckMenu(page, 'Import a deck');
  await box(page).fill('1xOP01-001\n4xOP01-016');
  await save(page).click();
  await expect(page).not.toHaveURL(url);
  expect((await saved(page)).map((d) => d.main.length)).toEqual([50, 4]);
});

test('Copy puts the link on the clipboard, and says so', async ({ page, context }) => {
  await context.grantPermissions(['clipboard-read', 'clipboard-write']);
  await importDeck(page, LIST);
  await deckMenu(page, 'Share');
  await page.getByRole('button', { name: 'Copy', exact: true }).click();
  await expect(page.getByRole('status').filter({ hasText: 'Copied.' })).toBeVisible();
  const text = await page.evaluate(() => navigator.clipboard.readText());
  expect(text).toBe(await page.locator('#share-text').inputValue());
});

test('on a phone: paste, look, save and share fit the screen', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 667 });
  await openImport(page);
  await box(page).fill(LIST);
  await expect(save(page)).toBeInViewport();
  await slow(page.locator('.import-deck')).toBeInViewport();
  const wide = () =>
    page.evaluate(() => {
      const d = document.querySelector('dialog[open]')!;
      const over = [...d.querySelectorAll('*')].filter((e) => e.scrollWidth > e.clientWidth + 1);
      return over.filter((e) => getComputedStyle(e).overflowX === 'auto').length;
    });
  expect(await wide()).toBe(0);
  await save(page).click();
  await newDeck(page);
});
