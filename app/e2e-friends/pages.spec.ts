/**
 * The friends pages, wired: what a link, a press or a message does to the page, to what the server hears,
 * and to what this device keeps. What each part decides by itself is in app/test/friends.
 */
import { expect, test, type Page } from '@playwright/test';
import { nextDecision, serveArt } from '../e2e/game-support.ts';
import type { ChallengeFormat } from '../../server/src/protocol.ts';
import { FakeServer, member } from './fake-server.ts';

const SECRET = 'made-up-for-this-test';
const KEY = 'optcg.friends';
const NOT_NOW = "Friend play isn't available right now. Try again later.";

let server: FakeServer;
let problems: string[];
test.beforeEach(async ({ page }) => {
  problems = [];
  page.on('pageerror', (e) => problems.push(e.message));
  await serveArt(page);
  server = await FakeServer.on(page);
});
test.afterEach(() => expect(problems).toEqual([]));

const title = (page: Page) => page.getByRole('heading', { level: 1 });
const main = (page: Page) => page.getByRole('main');
const row = (page: Page, name: string) => page.locator(`[data-member="${name}"]`);
const kept = (page: Page) =>
  page.evaluate((k) => JSON.parse(localStorage.getItem(k) ?? 'null') as unknown, KEY);
const kinds = (msgs: readonly { t: string }[]) => msgs.map((m) => m.t);

/** Ana, on a device that joined before, with whatever else it kept. */
async function asAna(page: Page, more: Record<string, unknown> = {}) {
  const group = { secret: SECRET, token: 'tok', name: 'Ana', ...more };
  await page.addInitScript(
    ([k, v]) => {
      if (sessionStorage.getItem('set')) return;
      sessionStorage.setItem('set', '1');
      localStorage.setItem(k!, v!);
    },
    [KEY, JSON.stringify(group)],
  );
}
/** Ben challenges Ana, she accepts, and the game is made. */
async function agree(page: Page, format: ChallengeFormat = 'standard') {
  await asAna(page);
  await page.goto('friends');
  await expect(row(page, 'Ben')).toContainText('Online');
  server.tellGroup({ t: 'challenged', challenge: 'c1', from: 'Ben', to: 'Ana', format });
  await page.getByRole('button', { name: "Accept Ben's challenge" }).click();
  await expect
    .poll(() => server.toGroup.at(-1))
    .toEqual({ t: 'answer', challenge: 'c1', accept: true });
  server.playing('g1');
  server.tellGroup({ t: 'members', members: server.members });
  server.tellGroup({ t: 'answered', challenge: 'c1', accept: true, game: 'g1' });
}
/** And picks the first deck there is. */
async function agreeAndPick(page: Page, format?: ChallengeFormat) {
  await agree(page, format);
  await page
    .getByRole('button', { name: /^Play this deck/ })
    .first()
    .click();
  await expect(main(page)).toContainText('Waiting for Ben to pick a deck…');
}

test.describe('the link', () => {
  test('leaves the address bar on load; then a name is asked, and the group is shown', async ({
    page,
  }) => {
    await page.goto(`friends#k=${SECRET}`);
    await expect(page).toHaveURL(/\/optcg-sim\/friends$/);
    expect(server.addresses).toEqual([]);
    await page.getByLabel('Your name').fill('ana');
    await page.getByRole('button', { name: 'Join' }).click();
    await expect(main(page)).toContainText("You're in the group as Ana.");
    await expect(row(page, 'Ben')).toContainText('Online');
    // The form is gone, and the keyboard goes on from the top of the page.
    await expect(title(page)).toBeFocused();
    expect(server.addresses.map(String)).toEqual([`wss://friends.test/group?k=${SECRET}`]);
    expect(server.toGroup).toEqual([{ t: 'join', name: 'ana' }]);
    expect(await kept(page)).toEqual({ secret: SECRET, token: 'tok', name: 'Ana' });
    await expect(page.getByRole('navigation').getByRole('link', { name: 'Friends' })).toBeVisible();
  });

  test('leaves it too when it is opened in a page that is running', async ({ page }) => {
    await page.goto('friends');
    await expect(page.getByLabel('Paste a group link')).toBeVisible();
    await page.evaluate((s) => void (location.hash = `#k=${s}`), SECRET);
    await expect(page.getByLabel('Your name')).toBeVisible();
    await expect(page).toHaveURL(/\/friends$/);
    expect(await kept(page)).toEqual({ secret: SECRET });
  });

  test('and when the running page goes to Friends with it', async ({ page }) => {
    await page.goto('about');
    await expect(title(page)).toBeVisible();
    await page.evaluate((s) => {
      history.pushState(null, '', `/optcg-sim/friends#k=${s}`);
      dispatchEvent(new PopStateEvent('popstate'));
    }, SECRET);
    await expect(page.getByLabel('Your name')).toBeVisible();
    await expect(page).toHaveURL(/\/friends$/);
  });
});

test.describe('the group', () => {
  test('a device that joined before connects by itself, and stops when the page is left', async ({
    page,
  }) => {
    await asAna(page);
    await page.goto('friends');
    await expect(row(page, 'Ben')).toContainText('Online');
    expect(server.toGroup).toEqual([{ t: 'join', name: 'Ana', token: 'tok' }]);
    server.tellGroup({ t: 'members', members: [member('Ana'), member('Cleo')] });
    await expect(row(page, 'Cleo')).toBeVisible();
    await page.getByRole('link', { name: 'About' }).click();
    await expect(title(page)).toContainText('About');
    await page.getByRole('navigation').getByRole('link', { name: 'Friends' }).click();
    // A new connection, so the last one was given up.
    await expect(row(page, 'Ben')).toBeVisible();
    expect(server.addresses).toHaveLength(2);
  });

  test('a server that cannot be reached', async ({ page }) => {
    server.down = true;
    await asAna(page);
    await page.goto('friends');
    await expect(main(page)).toContainText(NOT_NOW);
  });
});

test.describe('from a challenge to the game', () => {
  test('accepted: the game page opens and asks for a deck of the agreed format', async ({
    page,
  }) => {
    await agree(page);
    await expect(page).toHaveURL(/\/friends\/game\/g1$/);
    await expect(main(page)).toContainText('Pick your deck for this Standard game.');
    expect(await kept(page)).toMatchObject({
      game: { id: 'g1', format: 'standard', rival: 'Ben' },
    });
  });

  test('one this player made opens it too', async ({ page }) => {
    await asAna(page);
    await page.goto('friends');
    await page.getByRole('button', { name: 'Challenge Ben' }).click();
    await page.getByRole('dialog').getByLabel('Extra Regulation').check();
    await page.getByRole('dialog').getByRole('button', { name: 'Challenge' }).click();
    const made = { t: 'challenge', to: 'Ben', format: 'extra' } as const;
    await expect.poll(() => server.toGroup.at(-1)).toEqual(made);
    server.tellGroup({
      t: 'challenged',
      challenge: 'c1',
      from: 'Ana',
      to: 'Ben',
      format: 'extra',
    });
    await expect(main(page)).toContainText('Waiting for Ben to answer…');
    server.tellGroup({ t: 'answered', challenge: 'c1', accept: true, game: 'g1' });
    await expect(main(page)).toContainText('Pick your deck for this Extra Regulation game.');
  });

  test('the deck goes to the server, and a reload before the start sends it again', async ({
    page,
  }) => {
    await agreeAndPick(page);
    await expect(title(page)).toBeFocused();
    expect(kinds(server.toGame)).toEqual(['hello', 'deck']);
    const deck = server.toGame[1];
    server.toGame.length = 0;
    await page.reload();
    await expect(main(page)).toContainText('Waiting for Ben to pick a deck…');
    await expect(page.getByRole('button', { name: /^Play this deck/ })).toHaveCount(0);
    expect(kinds(server.toGame)).toEqual(['hello', 'deck']);
    expect(server.toGame[1]).toEqual(deck);
  });

  test('called off by this player', async ({ page }) => {
    await agreeAndPick(page);
    await page.getByRole('button', { name: 'Cancel game' }).click();
    await expect(page).toHaveURL(/\/friends$/);
    await expect(main(page)).toContainText('You canceled your game with Ben.');
    expect(server.toGame.at(-1)).toEqual({ t: 'end', unstarted: true });
    expect(await kept(page)).not.toHaveProperty('game');
  });

  test('called off by the other player', async ({ page }) => {
    await agreeAndPick(page);
    server.cancel();
    await expect(page).toHaveURL(/\/friends$/);
    await expect(main(page)).toContainText('Ben canceled the game.');
    await expect(main(page)).not.toContainText('You canceled');
    expect(kinds(server.toGame)).not.toContain('end');
  });
});

test.describe('a game that started', () => {
  test('shows the board; its home button leads to Friends, and Friends back to it', async ({
    page,
  }) => {
    await agreeAndPick(page);
    server.start();
    await expect(page.locator('#decision')).toBeVisible();
    // The deck was for the start.
    expect(await kept(page)).toMatchObject({ game: { id: 'g1', started: true } });
    expect(await kept(page)).not.toHaveProperty('game.deck');
    await page.getByRole('button', { name: 'Leave the game (Home)' }).click();
    await expect(page).toHaveURL(/\/friends$/);
    await expect(main(page)).toContainText('Your game with Ben is still open.');

    // A slow answer is no reason to ask for a deck, or to offer to call the game off.
    server.room = 'silent';
    await page.getByRole('link', { name: 'Return to game' }).click();
    await expect.poll(() => kinds(server.toGame).filter((t) => t === 'hello').length).toBe(2);
    await page.waitForTimeout(1500);
    await expect(main(page)).toContainText('Connecting…');
    await expect(page.getByRole('button', { name: 'Cancel game' })).toHaveCount(0);
    await expect(page.getByRole('button', { name: /^Play this deck/ })).toHaveCount(0);
    server.start();
    await expect(page.locator('#decision')).toBeVisible();
  });

  test('a rematch asks for a deck of the same format', async ({ page }) => {
    await agreeAndPick(page, 'extra');
    server.start();
    await expect(page.locator('#decision')).toBeVisible();
    server.room = 'waiting';
    server.tellGame({ t: 'rematch-ready', game: 'g2' });
    await expect(page).toHaveURL(/\/friends\/game\/g2$/);
    await expect(main(page)).toContainText('Pick your deck for this Extra Regulation game.');
    await expect(main(page)).not.toContainText("doesn't know which format");
  });

  test('going back to the last game takes nothing of what is kept of the new one', async ({
    page,
  }) => {
    await agreeAndPick(page, 'extra');
    server.start();
    await expect(page.locator('#decision')).toBeVisible();
    server.room = 'waiting';
    server.tellGame({ t: 'rematch-ready', game: 'g2' });
    await page
      .getByRole('button', { name: /^Play this deck/ })
      .first()
      .click();
    await expect(main(page)).toContainText('Waiting for Ben to pick a deck…');
    const g2 = await kept(page);
    expect(g2).toMatchObject({ game: { id: 'g2', format: 'extra', rival: 'Ben', deck: {} } });

    server.room = 'playing';
    await page.goBack();
    await expect(page.locator('#decision')).toBeVisible();
    expect(await kept(page)).toEqual(g2);
    server.room = 'waiting';
    await page.goForward();
    await expect(main(page)).toContainText('Waiting for Ben to pick a deck…');

    // The last game tells of the new one every time it is opened.
    server.room = 'playing';
    await page.goBack();
    await expect(page.locator('#decision')).toBeVisible();
    server.room = 'waiting';
    server.tellGame({ t: 'rematch-ready', game: 'g2' });
    await expect(page).toHaveURL(/\/friends\/game\/g2$/);
    await expect(main(page)).toContainText('Waiting for Ben to pick a deck…');
    expect(await kept(page)).toEqual(g2);
  });
});

test.describe('every other page', () => {
  test('Settings leads to Friends on a device that has not joined', async ({ page }) => {
    await page.goto('settings');
    await expect(page.getByRole('heading', { level: 2, name: 'Friends' })).toBeVisible();
    await page.getByRole('link', { name: 'open Friends' }).click();
    await page.getByLabel('Paste a group link').fill(`Join us: https://x.test/friends#k=${SECRET}`);
    await page.getByRole('button', { name: 'Open the link' }).click();
    await expect(page.getByLabel('Your name')).toBeVisible();
    expect(await kept(page)).toEqual({ secret: SECRET });
  });

  test('deleting everything says what goes with the group', async ({ page }) => {
    await asAna(page, { game: { id: 'g1', rival: 'Ben' } });
    await page.goto('settings');
    await page.getByRole('button', { name: 'Delete all saved games' }).click();
    await expect(main(page)).toContainText('this device loses its seat in it.');
    await page.getByRole('button', { name: 'Delete for good' }).click();
    await expect.poll(() => kept(page)).toBeNull();
  });

  test('a game against the AI is as always while the friends server is away', async ({ page }) => {
    server.down = true;
    await asAna(page, { game: { id: 'g1', rival: 'Ben' } });
    await page.addInitScript(() => localStorage.setItem('optcg.intro.v1', 'off'));
    await page.goto('play');
    await expect(title(page)).toContainText('New game');
    await expect(main(page)).not.toContainText(/friend/i);
    await page.goto('play?p1=OP17-039-rocks%231&seed=42&first=me&opp=rookie&start=1');
    await expect(page.locator('#decision')).toBeVisible();
    if ((await nextDecision(page)) === 'chooseFirst') await page.locator('#first-btn').click();
    await page.locator('#keep-btn').click();
    expect(await nextDecision(page)).toBe('main');
    await expect(page.locator('body')).not.toContainText(/friend/i);
    // It was not even asked.
    expect(server.addresses).toEqual([]);
  });
});
