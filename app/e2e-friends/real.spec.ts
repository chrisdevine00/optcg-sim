/**
 * Two browsers play each other over the real server program, which runs here (real-server.ts): what the
 * tests with one real end each cannot show. Every game is dealt anew, so no two runs are the same game.
 */
import { expect, test, type Browser } from '@playwright/test';
import { showCards } from '../e2e/game-support.ts';
import { SIDEWAYS, UPRIGHT } from '../e2e/support/mat.ts';
import { expectNothingHidden } from './hidden.ts';
import { Player, playOn, whoseMove, type Storage } from './player.ts';
import { CONTROL_PORT } from './ports.ts';

const server = async (what: 'stop' | 'start'): Promise<void> => {
  const done = await fetch(`http://localhost:${CONTROL_PORT}/${what}`, { method: 'POST' });
  expect(done.ok, await done.text()).toBe(true);
};

let secret: string;
let players: Player[] = [];
test.beforeAll(async () => {
  secret = await (await fetch(`http://localhost:${CONTROL_PORT}/secret`)).text();
});
test.afterEach(async () => {
  const problems = players.flatMap((p) => p.problems.map((what) => `${p.name}: ${what}`));
  await Promise.all(players.map((p) => p.context.close()));
  players = [];
  expect(problems).toEqual([]);
});

type Size = Parameters<typeof Player.open>[3];
async function open(
  browser: Browser,
  name: string,
  storage?: Storage,
  mat?: Size,
): Promise<Player> {
  const player = await Player.open(browser, name, storage, mat);
  players.push(player);
  return player;
}
/** Two new people in the group. */
async function join(
  browser: Browser,
  a: string,
  b: string,
  [matA, matB]: Size[] = [],
): Promise<[Player, Player]> {
  const two: [Player, Player] = [
    await open(browser, a, undefined, matA),
    await open(browser, b, undefined, matB),
  ];
  for (const p of two) await p.join(secret);
  return two;
}
const ROCKS = /^Play this deck: Rocks\.D\.Xebec/;
/** Has no card that the other one has. */
const FRANKY = /^Play this deck: Franky/;
async function start(
  browser: Browser,
  a: string,
  b: string,
  mats?: Size[],
): Promise<[Player, Player]> {
  const two = await join(browser, a, b, mats);
  const [ana, ben] = two;
  await ana.challenge(ben);
  await ana.pick(ROCKS);
  await expect(ana.main()).toContainText(`Waiting for ${b} to pick a deck…`);
  await ben.pick(FRANKY);
  for (const p of two) await p.playing();
  return two;
}
const other = (two: readonly [Player, Player], p: Player) => (two[0] === p ? two[1] : two[0]);
/** What the server said no to. */
const refusals = (p: Player) => p.frames.filter((f) => f.text.startsWith('{"t":"refused"'));
const told = (p: Player, what: string) => p.sent.filter(({ msg }) => msg.t === what);
/** By name: a rematch can change the seats. */
const deckOf = (p: Player) => {
  const { start } = p.over!.record;
  return 'setup' in start ? start.setup.decks[p.now!.seat] : null;
};
const leave = (p: Player) => p.button('Leave').click();

test('a whole game in playmat mode, one player sideways and one upright', async ({ browser }) => {
  test.setTimeout(240_000);
  const two = await start(browser, 'Mia', 'Tom', [SIDEWAYS, UPRIGHT]);
  await playOn(two, {}, async (n) => {
    if (n % 4 === 0) await Promise.all(two.map((p) => p.look()));
  });
  const { result, reason } = two[0].over!;
  expect(reason).toBe('rules');
  if (!('winner' in result)) throw new Error('nobody won');
  for (const p of two) {
    await expect(p.page.getByTestId('ending')).toContainText(
      result.winner === p.now!.seat ? 'You win' : 'You lose',
    );
    await p.toBoard();
    await expect(p.decision()).toContainText(
      result.winner === p.now!.seat ? 'You win' : 'You lose',
    );
    expect(refusals(p)).toEqual([]);
    expectNothingHidden(p);
  }
  await leave(two[0]);
  await expect(two[0].page).toHaveURL(/\/friends$/);
});

test('a whole game, its end, and a rematch', async ({ browser }) => {
  test.setTimeout(240_000);
  const two = await start(browser, 'Ana', 'Ben');
  const [ana, ben] = two;
  await playOn(two, {}, async (n) => {
    if (n % 4 === 0) await Promise.all(two.map((p) => p.look()));
  });
  expect(ana.over).toMatchObject({ reason: 'rules', result: ben.over!.result });
  const { result } = ana.over!;
  if (!('winner' in result)) throw new Error('nobody won');
  for (const p of two) {
    await expect(p.decision()).toContainText('Game over');
    await expect(p.decision()).toContainText(
      result.winner === p.now!.seat ? 'You win' : 'You lose',
    );
    expect(refusals(p)).toEqual([]);
    expectNothingHidden(p);
    await expect(p.button('Review this game')).toBeVisible();
    const [row, ...more] = await p.history(other(two, p).name);
    expect(row).toContain(result.winner === p.now!.seat ? 'Won against' : 'Lost to');
    expect(more).toEqual([]);
  }

  for (const p of two) await p.toBoard();
  const first = ana.page.url();
  const decks = two.map(deckOf);
  await ana.button('Rematch').click();
  await expect(ana.banner()).toContainText('Waiting for Ben…');
  expect(two.map((p) => told(p, 'saved').length)).toEqual([0, 0]);
  await ben.button('Rematch').click();
  for (const p of two) {
    await expect(p.page).not.toHaveURL(first);
    await p.playing();
    // They have left the first one's result.
    await expect
      .poll(() => told(p, 'saved').map(({ to }) => to))
      .toEqual([first.split('/').at(-1)]);
  }
  expect(ben.page.url()).toBe(ana.page.url());
  await playOn(two, { max: 10, stop: () => ana.count >= 6 });
  await ana.concede();
  await expect(ben.decision()).toContainText('Ana conceded.');
  await expect(ana.decision()).toContainText('You conceded.');
  expect(two.map(deckOf)).toEqual(decks);
  for (const p of two) await p.toBoard();

  await expect(ana.button('Review this game')).toBeVisible();
  await leave(ana);
  await expect(ana.page).toHaveURL(/\/friends$/);
  await expect.poll(() => told(ana, 'saved')).toHaveLength(2);
  await ben.button('Rematch').click();
  await expect(ben.banner()).toContainText('Ana can’t play right now.');
  expect(await ben.history('Ana')).toHaveLength(2);
});

test('whoever goes away, or the server, the game goes on where it was', async ({ browser }) => {
  test.setTimeout(240_000);
  const two = await start(browser, 'Cleo', 'Dan');
  const [cleo] = two;
  /** Dan's device, closed and opened again; until then `meanwhile`. */
  const danAgain = async (meanwhile: () => Promise<void>) => {
    const { frames } = two[1];
    const kept = await two[1].leave();
    await meanwhile();
    two[1] = await open(browser, 'Dan', kept);
    two[1].frames.push(...frames);
    await two[1].page.goto('friends');
    await expect(two[1].row('Cleo')).toBeVisible();
    return two[1];
  };
  /** The same position and the same question for both as before `what`. */
  const unchanged = async (what: () => Promise<void>) => {
    await whoseMove(two);
    const before = [];
    for (const p of two) await p.drawn();
    for (const p of two) before.push({ now: p.now, asked: await p.asked() });
    await what();
    for (const [i, p] of two.entries()) {
      await p.playing();
      await expect.poll(() => p.asked()).toBe(before[i]!.asked);
      expect(p.now).toEqual(before[i]!.now);
    }
  };

  let from = 0;
  for (const decides of ['Dan', 'Cleo']) {
    // Some way on, and not in the main phase only: whatever is asked then.
    await playOn(two, { stop: (next) => cleo.count >= from + 12 && next.name === decides });
    from = cleo.count;
    await unchanged(async () => {
      const dan = await danAgain(async () => {
        if (decides === 'Dan') await expect(cleo.banner()).toContainText('Dan is disconnected.');
      });
      await expect(dan.main()).toContainText('Your game with Cleo is still open.');
      await dan.page.getByRole('link', { name: 'Return to game' }).click();
    });
    await expect(cleo.banner()).not.toContainText('disconnected');
  }

  await playOn(two, { stop: () => cleo.count >= from + 6 });
  await unchanged(async () => {
    const heard = two.map((p) => p.frames.length);
    await server('stop');
    for (const p of two) await expect(p.banner()).toContainText('Connection lost.');
    await server('start');
    for (const [i, p] of two.entries()) {
      await expect.poll(() => p.frames.length, { timeout: 30_000 }).toBeGreaterThan(heard[i]!);
      await expect(p.banner()).not.toContainText('Connection lost.');
    }
  });
  from = cleo.count;
  await playOn(two, { stop: () => cleo.count >= from + 6 });
  for (const p of two) expect(refusals(p)).toEqual([]);

  // It ends while Dan is away.
  const dan = await danAgain(async () => {
    await cleo.concede();
    await expect(cleo.decision()).toContainText('You conceded.');
  });
  await expect(dan.main()).toContainText('Your game with Cleo has ended.');
  await dan.page.getByRole('link', { name: 'See the result' }).click();
  await expect(dan.decision()).toContainText('Cleo conceded.');
  // Nor did any of the positions sent again say more.
  for (const p of two) expectNothingHidden(p);
  await expect(dan.button('Review this game')).toBeVisible();
  const rows = await dan.history('Cleo');
  expect(rows).toHaveLength(1);
  expect(rows[0]).toContain('Won against');
  await leave(dan);
  await expect(dan.row('Cleo')).toBeVisible();
  await expect(dan.page.getByRole('link', { name: 'See the result' })).toHaveCount(0);
});

test('called off by each; then a sealed game, and rewinds', async ({ browser }) => {
  test.setTimeout(240_000);
  const two = await join(browser, 'Eva', 'Finn');
  const [eva, finn] = two;
  await eva.challenge(finn);
  await eva.button('Cancel game').click();
  await expect(eva.main()).toContainText('You canceled your game with Finn.');
  await expect(finn.main()).toContainText('Eva canceled the game.');
  await finn.challenge(eva, 'Extra Regulation');
  await finn.pick(FRANKY);
  await expect(finn.main()).toContainText('Waiting for Eva to pick a deck…');
  await finn.button('Cancel game').click();
  await expect(finn.main()).toContainText('You canceled your game with Eva.');
  await expect(eva.main()).toContainText('Finn canceled the game.');

  for (const { page } of two) {
    await page.goto('sealed');
    await page.getByRole('button', { name: 'Get your six packs' }).click();
    await page.getByRole('button', { name: 'Open pack' }).click();
    await showCards(page);
    await page.getByRole('button', { name: 'See the whole pack' }).click();
    await page.getByRole('button', { name: 'Skip to the full pool' }).click();
    await page.getByRole('button', { name: 'Suggest a deck' }).click();
    await page.getByRole('button', { name: 'Start the rounds' }).click();
    await page.goto('friends');
  }
  await expect(eva.row('Finn')).toContainText('Online');
  await eva.challenge(finn, 'Sealed');
  for (const p of two) await p.pick(/^Play this deck: Sealed deck/);
  for (const p of two) {
    await p.playing();
    await expect(p.page.locator('[data-zone="my-row"].bc-leader')).toHaveAttribute(
      'data-card',
      'P-900',
    );
  }

  // Someone ended their turn, and wants it back.
  await playOn(two, { stop: () => eva.now!.snapshot.view.turn.number >= 3 });
  const answers = (await whoseMove(two))!;
  const asks = other(two, answers);
  const at = asks.count;
  const question = `${asks.name} asks to rewind to their last decision.`;
  await asks.page.locator('#rewind-btn').click();
  await expect(answers.banner()).toContainText(question);
  await expect(asks.banner()).toContainText(`You asked ${answers.name} to rewind`);
  await answers.button('Decline').click();
  await expect(asks.page.locator('.play')).toContainText(
    `${answers.name} did not agree to the rewind.`,
  );
  expect([eva.count, finn.count]).toEqual([at, at]);

  await asks.page.locator('#rewind-btn').click();
  await expect(answers.banner()).toContainText(question);
  await answers.button('Allow').click();
  await expect.poll(() => eva.count).toBeLessThan(at);
  expect(await whoseMove(two)).toBe(asks);
  await asks.drawn();
  // The same two play on from there.
  const back = asks.count;
  await playOn(two, { stop: () => eva.count >= back + 4 });
  for (const p of two) expect(refusals(p)).toEqual([]);
});
