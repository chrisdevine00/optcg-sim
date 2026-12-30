/**
 * Home is the face-off (design 2026-12-28): your deck against the next opponent, Play between them.
 * The first visit asks its one question; a deck or an opponent is changed in a list on the other
 * side; what is picked is there next time.
 */
import { expect, test, type Page, type TestInfo } from '@playwright/test';
import { serveArt } from './game-support.ts';
import { axe as scan } from './m9-support.ts';

const answered = (page: Page) =>
  page.addInitScript(() => {
    if (!localStorage.getItem('optcg.welcome.v1'))
      localStorage.setItem('optcg.welcome.v1', JSON.stringify('know-rules'));
  });
/** Every movement that ends has ended. */
const settled = (page: Page) =>
  page.evaluate(() =>
    Promise.all(
      document
        .getAnimations()
        .filter((a) => a.effect?.getComputedTiming().iterations !== Infinity)
        .map((a) => a.finished.catch(() => null)),
    ).then(() => null),
  );
/** axe, once what fades in has done so: a color halfway is nobody's to read. */
const axe = async (page: Page, info: TestInfo, name: string) => {
  await settled(page);
  await scan(page, info, name);
};
const mine = (page: Page) => page.getByTestId('side-mine');
const theirs = (page: Page) => page.getByTestId('side-theirs');
const play = (page: Page) => page.getByTestId('play');
const row = (page: Page, id: string) => page.locator(`.fo-row[data-deck="${id}"]`);

test.beforeEach(({ page }) => serveArt(page));

test('the first visit shows only the question; "Just look around" answers it for good', async ({
  page,
}, info) => {
  await page.goto('./');
  await expect(page.getByTestId('welcome')).toBeVisible();
  await expect(play(page)).toHaveCount(0);
  await expect(page.locator('main a')).toHaveCount(0);
  await expect(page.locator('main .btn.primary')).toHaveCount(1);
  await axe(page, info, 'home-question');
  await page.getByRole('button', { name: 'Just look around' }).click();
  await expect(play(page)).toBeEnabled({ timeout: 20_000 });
  await page.reload();
  await expect(play(page)).toBeVisible();
  await expect(page.getByTestId('welcome')).toHaveCount(0);
});

test('two decks and Play: one press starts the game, and Back is Home', async ({ page }, info) => {
  await answered(page);
  await page.goto('./');
  await expect(play(page)).toBeEnabled({ timeout: 20_000 });
  await expect(page.getByRole('heading', { level: 1 })).toHaveText(
    /^Franky against .+, Pirate AI$/,
  );
  await expect(mine(page)).toHaveAttribute('data-deck', 'training:franky-base');
  await expect(mine(page).locator('.fo-card .face')).toBeVisible();
  await expect(theirs(page).locator('.fo-card .face')).toBeVisible();
  await axe(page, info, 'home-face-off');
  await play(page).click();
  await expect(page.locator('#decision')).toBeVisible({ timeout: 30_000 });
  await expect(page.locator('.oppname')).toContainText('Pirate AI');
  await expect(page).toHaveURL(/\/play\?p1=training%3Afranky-base&p2=/);
});

test('change deck: the list opens on the other side, Done closes it, and the pick stays', async ({
  page,
}, info) => {
  await answered(page);
  await page.goto('./');
  await expect(play(page)).toBeEnabled({ timeout: 20_000 });
  const change = page.getByRole('button', { name: 'Change deck' });
  await change.click();
  await expect(page.getByRole('heading', { level: 2, name: 'Your deck' })).toBeFocused();
  await expect(theirs(page)).toHaveCount(0);
  await expect(play(page)).toHaveCount(0);
  // One filled button at a time.
  await expect(page.locator('main .btn.primary')).toHaveCount(1);
  await axe(page, info, 'home-change-deck');

  await page.getByLabel('Find a deck').fill('sanji blocker');
  await expect(page.locator('.fo-row')).toHaveCount(1);
  await row(page, 'training:franky-gp').click();
  await expect(mine(page)).toContainText('Sanji Blocker tech');
  await page.getByLabel('Find a deck').fill('zzzz');
  await expect(page.getByText('No deck matches “zzzz”.')).toBeVisible();
  // Escape empties the search, then closes the list; focus is back where it was.
  await page.getByLabel('Find a deck').press('Escape');
  await expect(page.getByLabel('Find a deck')).toHaveValue('');
  await page.keyboard.press('Escape');
  await expect(page.getByTestId('panel')).toHaveCount(0);
  await expect(change).toBeFocused();
  await page.reload();
  await expect(mine(page)).toHaveAttribute('data-deck', 'training:franky-gp');

  // Back closes the list, not the page.
  await change.click();
  await expect(page.getByTestId('panel')).toBeVisible();
  await page.goBack();
  await expect(page.getByTestId('panel')).toHaveCount(0);
  await expect(play(page)).toBeVisible();
});

test('change opponent: the deck and the level, and both are there next time', async ({
  page,
}, info) => {
  await answered(page);
  await page.goto('./');
  await expect(play(page)).toBeEnabled({ timeout: 20_000 });
  await page.getByRole('button', { name: 'Change opponent' }).click();
  await expect(page.getByRole('heading', { level: 2, name: 'Against' })).toBeFocused();
  await expect(mine(page)).toHaveCount(0);
  const level = page.getByRole('radiogroup', { name: 'Level' });
  await expect(level.getByRole('radio')).toHaveCount(4);
  await axe(page, info, 'home-change-opponent');
  await level.getByText('Rookie').click();
  await row(page, 'OP17-058-kaido#1').click();
  await page.getByRole('button', { name: 'Done' }).click();
  await expect(page.getByRole('heading', { level: 1 })).toHaveText(
    'Franky against Kaido, Rookie AI',
  );
  await page.reload();
  await expect(page.getByRole('heading', { level: 1 })).toHaveText(
    'Franky against Kaido, Rookie AI',
  );
});

test('a favorite leads the list of decks', async ({ page }) => {
  await answered(page);
  await page.goto('decks');
  const tile = page.locator('.deck-tile[data-deck="OP17-039-rocks#1"]');
  const star = tile.getByRole('button', { name: /^Favorite: / });
  await expect(star).toHaveAttribute('aria-pressed', 'false');
  await star.click();
  await expect(star).toHaveAttribute('aria-pressed', 'true');
  await page.goto('./');
  await page.getByRole('button', { name: 'Change deck' }).click();
  await expect(page.getByTestId('panel')).toContainText('Favorites');
  // The first favorite is the deck that is yours to begin with.
  const favorites = page.locator('.fo-group').first().locator('.fo-row');
  await expect(favorites).toHaveCount(2);
  await expect(favorites.last()).toHaveAttribute('data-deck', 'OP17-039-rocks#1');
});

test('a Leader’s version is picked under its card, and Home, the list and the game show it', async ({
  page,
}, info) => {
  await answered(page);
  await page.goto('./');
  await expect(play(page)).toBeEnabled({ timeout: 20_000 });
  await expect(page.getByRole('radiogroup', { name: /^Art of / })).toHaveCount(0);
  await page.getByRole('button', { name: 'Change deck' }).click();
  const versions = page.getByRole('radiogroup', { name: 'Art of Franky' });
  await expect(versions.getByRole('radio')).toHaveCount(2);
  await expect(versions.getByRole('radio').first()).toBeChecked();
  const alt = /OP18-021_p1/;
  const card = mine(page).locator('.fo-card:not([data-last]) img');
  await expect(card).not.toHaveAttribute('src', alt);
  await versions.locator('label').nth(1).click();
  await expect(versions.getByRole('radio', { name: /^Alternate Art/ })).toBeChecked();
  await expect(card).toHaveAttribute('src', alt);
  await expect(row(page, 'training:franky-base').first().locator('img')).toHaveAttribute(
    'src',
    alt,
  );
  await axe(page, info, 'home-versions');
  // By keyboard, and back.
  await versions.getByRole('radio').nth(1).press('ArrowLeft');
  await expect(card).not.toHaveAttribute('src', alt);
  await versions.getByRole('radio').first().press('ArrowRight');
  await expect(card).toHaveAttribute('src', alt);
  // The list is still open after a reload.
  await page.reload();
  await expect(card).toHaveAttribute('src', alt, { timeout: 20_000 });
  await page.getByRole('button', { name: 'Done' }).click();
  await expect(play(page)).toBeEnabled({ timeout: 20_000 });
  await expect(card).toHaveAttribute('src', alt);
  await play(page).click();
  await expect(page.locator('#decision')).toBeVisible({ timeout: 30_000 });
  await expect(page.locator('.board img[src*="OP18-021_p1"]').first()).toBeAttached();
});

test('two sides with the same Leader each wear their own version, on Home and in the game', async ({
  page,
}) => {
  await answered(page);
  await page.addInitScript(() => {
    localStorage.removeItem('optcg.intro.v1'); // (The other tests run without the opening.)
    localStorage.setItem(
      'optcg.home.v1',
      JSON.stringify({ deck: 'training:franky-base', opponent: 'training:franky-base' }),
    );
  });
  await page.goto('./');
  await expect(play(page)).toBeEnabled({ timeout: 20_000 });
  const alt = /OP18-021_p1/;
  const card = (seat: string) =>
    page.getByTestId(`side-${seat}`).locator('.fo-card:not([data-last]) img');
  await page.getByRole('button', { name: 'Change deck' }).click();
  await mine(page).locator('.fo-versions label').nth(1).click();
  await expect(card('mine')).toHaveAttribute('src', alt);
  await page.getByRole('button', { name: 'Done' }).click();
  await expect(card('mine')).toHaveAttribute('src', alt);
  await expect(card('theirs')).toHaveAttribute('src', /OP18-021/);
  await expect(card('theirs')).not.toHaveAttribute('src', alt);
  await play(page).click();
  await expect(page.locator('#decision')).toBeVisible({ timeout: 30_000 });
  await expect(page.locator('.board [data-card="OP18-021"] img[src*="OP18-021"]')).toHaveCount(2);
  await expect(page.locator('.board [data-card="OP18-021"] img[src*="OP18-021_p1"]')).toHaveCount(
    1,
  );
  // A game from a link has its own opening, with the same two.
  await page.goto('./play?p1=training%3Afranky-base&p2=training%3Afranky-base&seed=7&start=1');
  const vs = page.getByTestId('versus');
  await expect(vs.locator('.vs-side.a img')).toHaveAttribute('src', alt, { timeout: 30_000 });
  await expect(vs.locator('.vs-side.b img')).toHaveAttribute('src', /OP18-021/);
  await expect(vs.locator('.vs-side.b img')).not.toHaveAttribute('src', alt);
});

test('the card stays put from a Leader with versions to one without', async ({ page }) => {
  await answered(page);
  await page.goto('./');
  await expect(play(page)).toBeEnabled({ timeout: 20_000 });
  await page.getByRole('button', { name: 'Change deck' }).click();
  await settled(page);
  const spot = () => mine(page).locator('.fo-spot').boundingBox();
  const versions = mine(page).locator('.fo-versions label');
  await expect(versions).toHaveCount(2);
  const before = await spot();
  let found = false;
  for (const id of await page
    .locator('.fo-row[data-deck^="starter:"]')
    .evaluateAll((rows) => rows.map((r) => (r as HTMLElement).dataset.deck!))) {
    await row(page, id).first().click();
    await expect(mine(page)).toHaveAttribute('data-deck', id);
    await expect(play(page).or(page.getByRole('button', { name: 'Done' }))).toBeVisible();
    await expect(mine(page).locator('.fo-card:not([data-last]) .face')).toBeVisible();
    if ((await versions.count()) === 0) {
      found = true;
      break;
    }
  }
  expect(found).toBe(true);
  const after = await spot();
  expect(Math.abs(after!.x - before!.x)).toBeLessThan(1);
  expect(Math.abs(after!.y - before!.y)).toBeLessThan(1);
  expect(Math.abs(after!.width - before!.width)).toBeLessThan(1);
});

test('other ways to play: two on this device, sealed, watch', async ({ page }, info) => {
  await answered(page);
  await page.goto('./');
  await expect(play(page)).toBeEnabled({ timeout: 20_000 });
  const ways = page.getByRole('button', { name: 'Other ways to play' });
  await ways.click();
  await expect(page.getByRole('link', { name: 'Sealed event' })).toHaveAttribute(
    'href',
    /\/sealed$/,
  );
  await expect(page.getByRole('link', { name: 'Watch the AI' })).toHaveAttribute(
    'href',
    /\/watch$/,
  );
  await expect(page.getByRole('link', { name: 'Play a friend' })).toHaveCount(0);
  await axe(page, info, 'home-ways');
  await page.keyboard.press('Escape');
  await expect(ways).toBeFocused();
  await ways.click();
  await page.getByRole('button', { name: 'Two on this device' }).click();
  await expect(page.getByRole('heading', { level: 2, name: 'Two players' })).toBeFocused();
  await page.getByLabel('Player 1 name').fill('Ann');
  await page.getByLabel('Player 2 name').fill('Bo');
  await axe(page, info, 'home-two-players');
  await page.getByRole('button', { name: 'Done' }).click();
  await expect(ways).toBeFocused();
  await expect(mine(page)).toContainText('Ann');
  await expect(theirs(page)).toContainText('Bo');
  await play(page).click();
  await expect(page.locator('#decision')).toBeVisible({ timeout: 30_000 });
  // A game for two is not the next game against the AI.
  await page.goto('./');
  await expect(page.getByRole('heading', { level: 1 })).toHaveText(/Pirate AI$/);
});

test('leaving while the game loads does not bring the game', async ({ page }) => {
  await answered(page);
  await page.goto('./');
  await expect(play(page)).toBeEnabled({ timeout: 20_000 });
  await play(page).click();
  await page.getByRole('navigation', { name: 'Main' }).getByRole('link', { name: 'Learn' }).click();
  await expect(page).toHaveURL(/\/learn$/);
  await page.waitForTimeout(2500);
  await expect(page).toHaveURL(/\/learn$/);
});

test('on /play the address follows what is picked: a reload and New game show the same decks', async ({
  page,
}) => {
  await answered(page);
  await page.goto('decks');
  // Arriving by a link, the page's heading has the focus.
  await page
    .locator('.deck-tile[data-deck="training:franky-base"]')
    .getByRole('link', { name: /^Play: / })
    .click();
  await expect(page.locator('#fo-title')).toBeFocused();
  await page.getByRole('button', { name: 'Change deck' }).click();
  await row(page, 'OP17-058-kaido#1').click();
  await page.getByRole('button', { name: 'Done' }).click();
  await expect(play(page)).toBeEnabled({ timeout: 20_000 });
  await expect(page).toHaveURL(/p1=OP17-058-kaido%231/);
  await page.reload();
  await expect(mine(page)).toHaveAttribute('data-deck', 'OP17-058-kaido#1');
  await play(page).click();
  await expect(page.locator('#decision')).toBeVisible({ timeout: 30_000 });
  await page.getByRole('button', { name: 'Game menu' }).click();
  await page.getByRole('menuitem', { name: 'New game' }).click();
  const leave = page.getByRole('button', { name: 'Leave game' });
  await play(page).or(leave).waitFor();
  if (await leave.isVisible()) await leave.click();
  await expect(mine(page)).toHaveAttribute('data-deck', 'OP17-058-kaido#1');
});

test('My games and Every game: the heading takes the focus both ways', async ({ page }) => {
  await answered(page);
  await page.goto('reviews?all=1');
  await page.getByRole('link', { name: 'Back to My games' }).press('Enter');
  await expect(page.getByRole('heading', { level: 1, name: 'My games' })).toBeFocused();
});

for (const size of [
  { width: 1211, height: 908 },
  { width: 820, height: 1180 },
  { width: 1024, height: 768 },
])
  test(`the opponent list fits its words at ${size.width}×${size.height}`, async ({ page }) => {
    await page.setViewportSize(size);
    await answered(page);
    await page.goto('./');
    await page.getByRole('button', { name: 'Change opponent' }).click();
    await expect(page.locator('.fo-row').first()).toBeVisible();
    // No name runs into the record beside it, and no level is broken over two lines.
    const bad = await page.evaluate(() => {
      const box = (el: Element) => {
        const range = document.createRange();
        range.selectNodeContents(el);
        return range.getBoundingClientRect();
      };
      const rows = [...document.querySelectorAll('.fo-row')].filter((row) => {
        const [name, rec] = [row.querySelector('b'), row.querySelector('.fo-row-rec')];
        if (!name || !rec) return true;
        const [a, b] = [box(name), box(rec)];
        return a.right > b.left && a.bottom > b.top && b.right > a.left && b.bottom > a.top;
      });
      const levels = [...document.querySelectorAll('.fo-seg span:not(.sr-only)')].filter(
        (el) => box(el).height > 30 || el.scrollWidth > el.clientWidth,
      );
      return [...rows, ...levels].map((el) => el.textContent);
    });
    expect(bad).toEqual([]);
  });

test('the rays stay centered on the cards, through a list and back, and nothing is left behind', async ({
  page,
}) => {
  await answered(page);
  await page.goto('./');
  await expect(play(page)).toBeEnabled({ timeout: 20_000 });
  /** How far the middle of the rays is from the middle of their card, at worst. */
  const off = () =>
    page.evaluate(() =>
      Math.max(
        ...[...document.querySelectorAll('.fo-spot')].map((spot) => {
          const mid = (el: Element) => {
            const r = el.getBoundingClientRect();
            return [r.left + r.width / 2, r.top + r.height / 2] as const;
          };
          const [a, b] = [mid(spot.querySelector('.fo-rays')!), mid(spot)];
          return Math.hypot(a[0] - b[0], a[1] - b[1]);
        }),
      ),
    );
  expect(await off()).toBeLessThan(1.5);
  await page.getByRole('button', { name: 'Change opponent' }).click();
  expect(await off()).toBeLessThan(1.5);
  await row(page, 'OP17-058-kaido#1').click();
  await expect(page.locator('.fo-card[data-dealt]')).toHaveCount(1);
  await page.getByRole('button', { name: 'Done' }).click();
  await expect(page.getByRole('heading', { level: 1 })).toHaveText(/ against Kaido/);
  expect(await off()).toBeLessThan(1.5);
  await expect(page.locator('.fo-gone')).toHaveCount(0);
  // Closed while it is still opening: the page is whole.
  await page.getByRole('button', { name: 'Change deck' }).click();
  await page.keyboard.press('Escape');
  await expect(page.locator('.fo-gone')).toHaveCount(0);
  await expect(mine(page)).toBeVisible();
  await expect(play(page)).toBeEnabled();
});

for (const [width, height] of [
  [390, 844],
  [375, 667],
  [834, 1194],
] as const)
  test(`the seam and Play are where the two decks meet at ${width}×${height}`, async ({ page }) => {
    await page.setViewportSize({ width, height });
    await answered(page);
    await page.goto('./');
    await expect(play(page)).toBeEnabled({ timeout: 20_000 });
    const off = () =>
      page.evaluate(() => {
        const box = (s: string) => document.querySelector(s)!.getBoundingClientRect();
        const middle = (s: string) => box(s).top + box(s).height / 2;
        const meet = box('.fo-side.mine').bottom;
        return Math.max(...['.fo-line', '.fo-play'].map((s) => Math.abs(middle(s) - meet)));
      });
    await expect.poll(off).toBeLessThan(1.5);
  });

test('with reduced motion the face-off is still', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await answered(page);
  await page.goto('./');
  await expect(play(page)).toBeEnabled({ timeout: 20_000 });
  await page.getByRole('button', { name: 'Change deck' }).click();
  await expect(page.getByTestId('panel')).toBeVisible();
  await expect(page.locator('.fo-gone')).toHaveCount(0);
  const moving = await page.evaluate(
    () =>
      document.getAnimations().filter((a) => {
        const el = (a.effect as KeyframeEffect | null)?.target;
        // A card's picture fades in when it arrives, in place: that is no motion (accessibility.md §7).
        const arrives =
          el?.tagName === 'IMG' && (a as CSSTransition).transitionProperty === 'opacity';
        return (
          !arrives && el?.closest('.fo') && (a.effect!.getComputedTiming().duration as number) > 0
        );
      }).length,
  );
  expect(moving).toBe(0);
});

for (const [width, height] of [
  [375, 667],
  [393, 659],
] as const)
  test(`on a ${width} x ${height} phone either list opens at the top of the page`, async ({
    page,
  }) => {
    await page.setViewportSize({ width, height });
    await answered(page);
    await page.goto('./');
    await expect(play(page)).toBeEnabled({ timeout: 20_000 });
    for (const name of ['Change deck', 'Change opponent']) {
      await page.getByRole('button', { name }).click();
      await expect(page.locator('#fo-panel-h')).toBeFocused();
      await expect.poll(() => page.evaluate(() => window.scrollY)).toBe(0);
      await expect(page.locator('#fo-panel-h')).toBeInViewport();
      // It stays there once the list has settled.
      await page.waitForTimeout(700);
      expect(await page.evaluate(() => window.scrollY)).toBe(0);
      await page.keyboard.press('Escape');
      await expect(page.getByTestId('panel')).toHaveCount(0);
    }
  });
