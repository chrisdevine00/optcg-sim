/**
 * A new game opens with the dice (owner, 2026-12-27): each player rolls, the higher roll chooses who
 * goes first, and only then are the hands drawn. The other specs keep the seeded coin
 * (playwright.config.ts); these roll. What a throw looks like is in app/test/dice-throw.test.ts, and
 * what waits for it in app/test/dice-controller.test.ts.
 */
import { expect, test, type Page } from '@playwright/test';
import { serveArt } from './game-support.ts';
import { axe } from './m9-support.ts';
import { box } from './support/mat.ts';

const PHONE = { width: 393, height: 852 };
const IPAD = { width: 1024, height: 1366 };
const DECKS = 'p1=training%3Afranky-base&p2=OP17-058-kaido%231';
/** What these decks roll by seed: you and the AI. */
const WIN = 5; // 5 to 1
const LOSE = 3; // 1 to 4
const TIE = 7; // 4 to 4, and again

test.use({
  storageState: {
    cookies: [],
    origins: [],
  },
});

interface Opts {
  mat?: boolean;
  size?: { width: number; height: number };
  query?: string;
  opp?: string;
}
async function open(
  page: Page,
  seed: number,
  { mat = true, size, query = '', opp = 'pirate' }: Opts = {},
) {
  await serveArt(page);
  if (size) await page.setViewportSize(size);
  await page.addInitScript((on) => {
    localStorage.setItem('optcg.intro.v1', 'off');
    localStorage.setItem('optcg.playmat.v1', on ? 'on' : 'off');
  }, mat);
  await page.goto(`./play?${DECKS}&opp=${opp}&seed=${seed}${query}&start=1`);
  await expect(page.locator('#decision')).toBeVisible({ timeout: 15_000 });
}
const dice = (page: Page) => page.getByTestId('dice');
const roll = (page: Page) => page.locator('#roll-btn');
const live = (page: Page) =>
  expect(dice(page)).toHaveAttribute('data-mode', 'live', { timeout: 15_000 });
const lie = (page: Page) => expect(dice(page)).toHaveAttribute('data-air', '0', { timeout: 6000 });
/** The faces the dice show, as they are drawn. */
const up = (page: Page) => dice(page).getAttribute('data-up');
const words = (page: Page) => page.locator('#decision');
const deck = (page: Page, n: number) =>
  expect(page.getByRole('button', { name: `Your deck, ${n} cards` })).toBeAttached();
/** No hand is drawn yet: every card is in the deck. */
const noHands = async (page: Page) => {
  await deck(page, 50);
  await expect(page.getByRole('button', { name: 'Opponent’s deck, 50 cards' })).toBeAttached();
};

interface Told {
  rolled: number;
  landed: number;
  up: string;
  text: string;
}
/**
 * Everything the bar and the announcer tell from now on, with how many dice had been rolled and how many
 * of them lay still at that moment. Every change is recorded as it happens: a slow page may show the
 * whole throw between two looks of a test.
 */
async function listen(page: Page) {
  await page.evaluate(() => {
    const all: Told[] = [];
    Object.assign(window, { told: all });
    const look = () => {
      const drawn = document.querySelector<HTMLElement>('[data-testid="dice"]');
      if (!drawn) return;
      const { rolled, air, up } = drawn.dataset;
      const text = ['#decision', '#announce-polite', '#announce-assertive']
        .map((s) => document.querySelector(s)?.textContent ?? '')
        .join(' | ');
      const x = { rolled: Number(rolled), landed: Number(rolled) - Number(air), up: up!, text };
      if (JSON.stringify(x) !== JSON.stringify(all.at(-1))) all.push(x);
    };
    new MutationObserver(look).observe(document.body, {
      subtree: true,
      childList: true,
      characterData: true,
      attributes: true,
    });
  });
  return () => page.evaluate(() => (window as unknown as { told: Told[] }).told);
}

test('you roll, the AI rolls, the faces are the numbers told, and the winner chooses; then the hands come', async ({
  page,
}, info) => {
  await open(page, WIN);
  await live(page);
  await expect(words(page)).toContainText('High roll chooses who goes first');
  await noHands(page);
  if (info.project.name === '720p') await axe(page, info, 'dice');
  const told = await listen(page);
  await roll(page).click();
  await expect(words(page)).toContainText('You won the roll, 5 to 1', { timeout: 6000 });
  expect(await up(page)).toBe('5 1');
  // The same is said.
  await expect(page.locator('#announce-polite')).toContainText('You won the roll, 5 to 1.');
  // Nothing told a number, in words or aloud, while its die was in the air: mine is the first to land.
  const all = await told();
  const at = (landed: number) => all.filter((x) => x.landed === landed && x.rolled > landed);
  expect(at(0)[0]?.text).toContain('Skip');
  // (The die as it is drawn: mine shows its 5 whenever a 5 is told.)
  for (const x of all) if (/5/.test(x.text)) expect(x.up).toMatch(/^5 /);
  for (const x of at(0)) expect(x.text).not.toMatch(/\d/);
  for (const x of at(1)) expect(x.text).not.toMatch(/won|to \d|Kaido: Rolled/);
  await noHands(page);
  await page.getByRole('button', { name: 'Go second' }).click();
  await deck(page, 45);
  // The picture is gone, with all it held.
  await expect(dice(page)).toHaveCount(0);
  await expect(page.locator('canvas')).toHaveCount(0);
});

test('the AI that wins says what it chose, before any hand is drawn', async ({ page }) => {
  await open(page, LOSE);
  await live(page);
  await roll(page).click();
  await expect(words(page)).toContainText(
    'Kaido won the roll, 4 to 1, and goes second. You go first.',
    { timeout: 6000 },
  );
  expect(await up(page)).toBe('1 4');
  await noHands(page);
  await roll(page).click();
  await expect(page.locator('#decision[data-kind="mulligan"]')).toBeVisible();
});

test('a tie is rolled again', async ({ page }) => {
  await open(page, TIE);
  await live(page);
  await roll(page).click();
  await expect(words(page)).toContainText('Both rolled 4. Roll again', { timeout: 6000 });
  expect(await up(page)).toBe('4 4');
  await roll(page).click();
  await expect(dice(page)).toHaveAttribute('data-rolled', '4');
  await lie(page);
  const [a, b] = (await up(page))!.split(' ').map(Number) as [number, number];
  if (a === b) await expect(words(page)).toContainText(`Both rolled ${a}. Roll again`);
  else
    await expect(words(page)).toContainText(`won the roll, ${Math.max(a, b)} to ${Math.min(a, b)}`);
});

for (const [name, size] of [
  ['a phone', PHONE],
  ['a tablet', IPAD],
] as const)
  test(`on ${name} the die itself is flicked, or tapped`, async ({ page }) => {
    await open(page, WIN, { size });
    await live(page);
    const die = await box(page.getByTestId('my-die'));
    const [x, y] = [die.x + die.width / 2, die.y + die.height / 2];
    // The die's target is as large as a finger needs.
    expect(die.width).toBeGreaterThanOrEqual(44);
    await page.mouse.move(x, y);
    await page.mouse.down();
    await page.mouse.move(x - 30, y + 20, { steps: 3 });
    await page.mouse.move(x - 110, y - 50, { steps: 3 });
    await page.mouse.up();
    await expect(words(page)).toContainText('You won the roll, 5 to 1', { timeout: 6000 });
    expect(await up(page)).toBe('5 1');

    await open(page, TIE, { size });
    await live(page);
    await page.getByTestId('my-die').click();
    await expect(words(page)).toContainText('Both rolled 4', { timeout: 6000 });
    // Each die stays on its own side, clear of the bar.
    const bar = await box(words(page));
    const again = await box(page.getByTestId('my-die'));
    expect(again.y + again.height / 2).toBeGreaterThan(bar.y + bar.height);
  });

for (const mat of [true, false])
  test(`by keyboard (${mat ? 'the mat' : 'the side panel'}): Enter rolls, S skips, 1 and 2 choose`, async ({
    page,
  }) => {
    await open(page, WIN, { mat });
    await live(page);
    await page.keyboard.press('Enter');
    await expect(roll(page)).toContainText('Skip');
    const t0 = Date.now();
    await page.keyboard.press('s');
    await expect(words(page)).toContainText('You won the roll, 5 to 1', { timeout: 6000 });
    expect(await up(page)).toBe('5 1');
    // (Not a measure of speed: only that it does not wait for something else.)
    expect(Date.now() - t0).toBeLessThan(5000);
    await page.keyboard.press('1');
    await expect(page.locator('[data-kind="mulligan"]').first()).toBeAttached();
    await deck(page, 45);
  });

test('with reduced motion the dice are flat, and every number is there at once', async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await open(page, WIN);
  await expect(dice(page)).toHaveAttribute('data-mode', 'flat');
  await expect(page.locator('canvas')).toHaveCount(0);
  await roll(page).click();
  await expect(page.locator('.die-flat[data-player="p1"]')).toHaveAttribute('data-value', '5');
  await expect(page.locator('.die-flat[data-player="p1"] circle')).toHaveCount(5);
  await expect(page.locator('.die-flat[data-player="p2"]')).toHaveAttribute('data-value', '1');
  await expect(words(page)).toContainText('You won the roll, 5 to 1');
});

test('where the 3D does not load the dice are flat; where none of it loads the game still rolls', async ({
  page,
}) => {
  await page.route(/assets\/stage-.*\.js/, (r) => r.abort());
  await open(page, WIN);
  await expect(dice(page)).toHaveAttribute('data-mode', 'flat');
  await roll(page).click();
  await expect(words(page)).toContainText('You won the roll, 5 to 1');

  await page.route(/assets\/(Dice|words)-.*\.js/, (r) => r.abort());
  await open(page, WIN, { mat: false });
  await roll(page).click();
  await expect(page.locator('[data-kind="chooseFirst"]').first()).toBeAttached();
  await expect(dice(page)).toHaveCount(0);

  // On one device the one who won is named, also there.
  await open(page, LOSE, { mat: false, opp: 'hotseat' });
  for (let i = 0; i < 2; i++) await roll(page).click();
  await expect(words(page)).toContainText('Player 2 won the roll');
});

test('two players on one device roll and choose at the one screen, and the curtain comes with the hands', async ({
  page,
}) => {
  await open(page, WIN, { opp: 'hotseat' });
  await live(page);
  await expect(page.locator('.curtain')).toHaveCount(0);
  for (let i = 0; i < 2; i++) {
    await expect(roll(page)).toHaveText('Roll');
    await roll(page).click();
    await expect(dice(page)).toHaveAttribute('data-rolled', String(i + 1));
    await lie(page);
  }
  await expect(words(page)).toContainText('won the roll, 5 to 1');
  await expect(page.locator('.curtain')).toHaveCount(0);
  await page.getByRole('button', { name: 'Go first' }).click();
  await expect(page.locator('.curtain')).toBeVisible();
});

test('a rewind brings the roll back, and it comes out the same', async ({ page }) => {
  await open(page, WIN);
  await live(page);
  await roll(page).click();
  await expect(words(page)).toContainText('You won the roll, 5 to 1', { timeout: 6000 });
  await page.getByRole('button', { name: 'Go first' }).click();
  await expect(page.locator('[data-kind="mulligan"]').first()).toBeAttached();
  await page.keyboard.press('Control+z');
  await expect(words(page)).toContainText('You won the roll, 5 to 1');
  await live(page);
  expect(await up(page)).toBe('5 1');
  await page.keyboard.press('Control+z');
  await expect(roll(page)).toHaveText('Roll');
  await roll(page).click();
  await expect(words(page)).toContainText('You won the roll, 5 to 1', { timeout: 6000 });
  expect(await up(page)).toBe('5 1');
});

test('a rewind after the hands were drawn, with the dice long gone, brings them back', async ({
  page,
}) => {
  await open(page, WIN);
  await live(page);
  await roll(page).click();
  await expect(words(page)).toContainText('You won the roll, 5 to 1', { timeout: 6000 });
  await page.getByRole('button', { name: 'Go first' }).click();
  await deck(page, 45);
  await expect(dice(page)).toHaveCount(0);
  await page.keyboard.press('Control+z');
  await expect(words(page)).toContainText('You won the roll, 5 to 1');
  await live(page);
  expect(await up(page)).toBe('5 1');
  await page.keyboard.press('Control+z');
  await roll(page).click();
  await expect(dice(page)).not.toHaveAttribute('data-air', '0');
  await expect(words(page)).toContainText('You won the roll, 5 to 1', { timeout: 6000 });
  expect(await up(page)).toBe('5 1');
});

test('a rewind with a die in the air stops it, and the next roll tells nothing early', async ({
  page,
}) => {
  await open(page, WIN);
  await live(page);
  // What is said, with whether a die was still in the air then.
  await page.evaluate(() => {
    const seen: string[] = ((window as unknown as { early: string[] }).early = []);
    new MutationObserver(() => {
      const d = document.querySelector<HTMLElement>('[data-testid="dice"]');
      const text = document.querySelector('#decision')?.textContent ?? '';
      if (d?.dataset.air === '2' && /\d/.test(text)) seen.push(text);
    }).observe(document.body, {
      subtree: true,
      childList: true,
      characterData: true,
      attributes: true,
    });
  });
  for (let i = 0; i < 2; i++) {
    await roll(page).click();
    await expect(dice(page)).not.toHaveAttribute('data-air', '0');
    await page.keyboard.press('Control+z');
    await expect(roll(page)).toHaveText('Roll');
    await expect(dice(page)).toHaveAttribute('data-rolled', '0');
    expect(await up(page)).toBe('1 1');
  }
  await roll(page).click();
  await expect(words(page)).toContainText('You won the roll, 5 to 1', { timeout: 6000 });
  expect(await up(page)).toBe('5 1');
  expect(await page.evaluate(() => (window as unknown as { early: string[] }).early)).toEqual([]);
});

test('nobody rolls where the first player is given, or in a set position', async ({ page }) => {
  await open(page, WIN, { query: '&first=me' });
  await expect(page.locator('[data-kind="chooseFirst"]').first()).toBeAttached();
  await expect(dice(page)).toHaveCount(0);
  await serveArt(page);
  await page.goto('./play?scenario=lethal&start=1');
  await expect(page.locator('#decision')).toBeVisible({ timeout: 15_000 });
  await expect(dice(page)).toHaveCount(0);
});

test('a turned tablet keeps the dice on their own sides, also in the middle of a throw', async ({
  page,
}) => {
  await open(page, TIE, { size: IPAD });
  await live(page);
  // (Looked for from before the press, on every frame: a page that stops may show little of the throw.)
  const thrown = page.waitForFunction(
    () => document.querySelector('[data-testid="dice"]')?.getAttribute('data-air') !== '0',
  );
  await Promise.all([thrown, roll(page).click()]);
  await page.setViewportSize({ width: IPAD.height, height: IPAD.width });
  await expect(words(page)).toContainText('Both rolled 4. Roll again', { timeout: 6000 });
  expect(await up(page)).toBe('4 4');
  // The game lays itself out again a moment after the turn, all at once: a slow page may have told the
  // roll before that. The bar and the die are measured in the turned layout, and in the same frame.
  await expect
    .poll(async () => {
      const c = await box(page.locator('.dice canvas'));
      return [Math.round(c.width), Math.round(c.height)];
    })
    .toEqual([IPAD.height, IPAD.width]);
  const [bar, mine] = await page.evaluate(() =>
    ['#decision', '[data-testid="my-die"]'].map((s) => {
      const { y, height } = document.querySelector(s)!.getBoundingClientRect();
      return { y, height };
    }),
  );
  expect(mine!.y + mine!.height / 2).toBeGreaterThan(bar!.y + bar!.height);
  expect(mine!.y + mine!.height).toBeLessThanOrEqual(IPAD.width);
  // It is thrown again from there.
  await roll(page).click();
  await expect(dice(page)).toHaveAttribute('data-rolled', '4');
  await lie(page);
  await expect(dice(page)).toHaveAttribute('data-mode', 'live');
  const c = await box(page.locator('.dice canvas'));
  expect([Math.round(c.width), Math.round(c.height)]).toEqual([IPAD.height, IPAD.width]);
});

test('with the intro and the sound on, the dice are heard, and then the game', async ({ page }) => {
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await serveArt(page);
  await page.addInitScript(() => {
    localStorage.setItem('optcg.sound.v1', 'on');
    const w = window as unknown as { heard: string[] };
    w.heard = [];
    window.addEventListener('optcg:sound', (e) => w.heard.push((e as CustomEvent<string>).detail));
  });
  const heard = () => page.evaluate(() => (window as unknown as { heard: string[] }).heard);
  await page.goto(`./play?${DECKS}&opp=pirate&seed=${WIN}&speed=4&start=1`);
  await expect(page.getByTestId('versus')).toBeVisible({ timeout: 15_000 });
  await page.keyboard.press('Escape');
  await live(page);
  await roll(page).click();
  await expect(words(page)).toContainText('You won the roll, 5 to 1', { timeout: 6000 });
  expect(await up(page)).toBe('5 1');
  // Picked up, thrown, bouncing and still; nothing of the game before it is shown. (The other die is
  // picked up in its own time: on a slow machine that is heard by itself, before the first throw.)
  const dice = await heard();
  const upTo = dice.slice(0, dice.indexOf('diceThrow'));
  expect(dice).toContain('diceThrow');
  expect(['dicePick', 'dicePick,dicePick']).toContain(upTo.join());
  expect(dice).toEqual(expect.arrayContaining(['diceHit', 'diceSettle']));
  expect(dice.filter((c) => !c.startsWith('dice'))).toEqual([]);
  await page.getByRole('button', { name: 'Go first' }).click();
  await deck(page, 45);
  // The decks are shuffled and the hands dealt: the game's own first sounds.
  await expect
    .poll(async () => (await heard()).filter((c) => !c.startsWith('dice')))
    .toEqual(['shuffle', 'deal']);
  await page.getByRole('button', { name: 'Keep' }).click();
  await expect.poll(heard, { timeout: 15_000 }).toContain('turn');
  expect(errors).toEqual([]);
});

test('on a machine that draws three pictures a second, a roll takes about as long as on any other', async ({
  page,
}) => {
  await page.addInitScript(() => {
    const raf = window.requestAnimationFrame.bind(window);
    window.requestAnimationFrame = (f) => window.setTimeout(() => raf(f), 315);
  });
  await open(page, WIN);
  await live(page);
  await roll(page).click();
  // (It played in slow motion there, and took 7.4 s instead of about 1.6.)
  await expect(words(page)).toContainText('You won the roll, 5 to 1', { timeout: 4500 });
  expect(await up(page)).toBe('5 1');
});
