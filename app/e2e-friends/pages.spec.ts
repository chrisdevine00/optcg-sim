/**
 * The friends pages, wired: what a link, a press or a message does to the page, to what the server hears,
 * and to what this device keeps. What each part decides by itself is in app/test/friends.
 */
import { expect, test, type Page } from '@playwright/test';
import { covered, nextDecision, serveArt } from '../e2e/game-support.ts';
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
/** As many games as the store takes, and not the one that is in it. */
async function fillStore(page: Page) {
  await page.evaluate(
    () =>
      new Promise<void>((resolve, reject) => {
        const open = indexedDB.open('optcg-sim');
        open.onerror = () => reject(open.error);
        open.onsuccess = () => {
          const tx = open.result.transaction(['games', 'summaries'], 'readwrite');
          const [games, summaries] = [tx.objectStore('games'), tx.objectStore('summaries')];
          const all = games.getAll();
          all.onsuccess = () => {
            const { id, record, meta } = all.result[0];
            games.delete(id);
            summaries.delete(id);
            const { mode: _m, opponentName: _o, ...rest } = meta;
            for (let i = 0; i < 200; i++) {
              const game = { id: `g${i}`, meta: { ...rest, tier: 'rookie', endedAt: i } };
              games.put({ ...game, record });
              summaries.put(game);
            }
          };
          tx.oncomplete = () => {
            open.result.close();
            resolve();
          };
          tx.onerror = () => reject(tx.error);
        };
      }),
  );
}
/** A tap goes through a note's words to the board: `covered` has to see them. */
const seeNotes = (page: Page) =>
  page.addStyleTag({ content: '.mat-notes, .mat-notes * { pointer-events: auto !important; }' });
/** By the home button, from a game that goes on. */
async function leaveOpenGame(page: Page) {
  await page.getByRole('button', { name: 'Leave the game (Home)' }).click();
  await page.getByRole('button', { name: 'Leave game', exact: true }).click();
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
    await page.evaluate(() =>
      localStorage.setItem('optcg.welcome.v1', JSON.stringify('know-rules')),
    );
    await page.getByRole('navigation').getByRole('link', { name: 'Play' }).click();
    await page.getByRole('button', { name: 'Other ways to play' }).click();
    await page.getByRole('link', { name: 'Play a friend' }).click();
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
    // It asks first, once a hand is dealt, and says that the game is not lost.
    server.goOn();
    await expect(page.locator('.bc[data-zone="hand"]').first()).toBeVisible();
    const question = page.getByRole('dialog', { name: 'Leave this game?' });
    await page.getByRole('button', { name: 'Leave the game (Home)' }).click();
    await expect(question).toContainText('You can open it again from the Friends page.');
    await question.getByRole('button', { name: 'Keep playing' }).click();
    await expect(question).toHaveCount(0);
    await expect(page).toHaveURL(/\/game\/g1$/);
    await leaveOpenGame(page);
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

  for (const width of [1024, 1440])
    test(`a name of 20 wide letters stays inside its chips, at ${width}`, async ({ page }) => {
      server.ben = 'W'.repeat(20);
      await page.setViewportSize({ width, height: 768 });
      await agreeAndPick(page);
      server.start();
      await expect(page.locator('#decision')).toBeVisible();
      // On Ben's turn every chip names him.
      server.bensTurn();
      await expect(page.locator('.turn-chip')).toContainText(server.ben);
      const boxes = await page.evaluate(() =>
        [
          ['.opp-tag', '.oppid'],
          ['.oppname', '.oppid'],
          ['.turn-plate', '.midline'],
          ['.stepper', '.midline'],
          ['.turn-chip', '.rail-head'],
          ['.rail-head > :last-child', '.rail-head'],
          ['.log-row .chip.actor.opp', '.log-row:has(.chip.actor.opp)'],
        ].map(([inner, outer]) => {
          const [a, b] = [inner!, outer!].map((q) =>
            document.querySelector(q)!.getBoundingClientRect(),
          );
          return { inner, left: a!.left - b!.left, right: b!.right - a!.right };
        }),
      );
      for (const { inner, left, right } of boxes) {
        expect(left, `${inner} on the left`).toBeGreaterThanOrEqual(0);
        expect(right, `${inner} on the right`).toBeGreaterThanOrEqual(0);
      }
      for (const q of ['.opp-tag', '.turn-plate', '.turn-chip']) {
        const chip = page.locator(q).first();
        expect(await chip.evaluate((el) => getComputedStyle(el).textOverflow), q).toBe('ellipsis');
      }
      // All of it, for the pointer and for a screen reader.
      await expect(page.locator('.opp-tag')).toHaveAttribute('title', server.ben);
      await expect(page.locator('.oppid .sr-only')).toContainText(server.ben);
      // What a game against the AI says there is never cut, with wider text spacing (WCAG 1.4.12) either.
      await page.addStyleTag({
        content: '* { letter-spacing: 0.12em !important; word-spacing: 0.16em !important; }',
      });
      const cut = await page.locator('.turn-plate').evaluate((el) => {
        el.textContent = 'Opponent’s turn';
        return el.scrollWidth - el.clientWidth;
      });
      expect(cut).toBe(0);
    });

  // The side panel's sections can be minimized or removed (docs/superpowers/specs/2026-12-22-rail-stack-design.md):
  // what the player must read or answer is not one of them.
  for (const [width, height] of [
    [1024, 768],
    [1180, 820],
    [1440, 900],
    [1032, 1376],
  ] as const)
    for (const sections of ['open', 'min', 'off'] as const)
      test(`what the server says stays in sight, at ${width} by ${height}, sections ${sections}`, async ({
        page,
      }) => {
        await page.setViewportSize({ width, height });
        await page.addInitScript(
          (mode) =>
            localStorage.setItem('optcg.rail.v1', JSON.stringify({ log: mode, details: mode })),
          sections,
        );
        await agreeAndPick(page);
        server.start();
        await expect(page.locator('#decision')).toBeVisible();
        const says = page.locator('.friend-banner p');
        const inSight = async (text: string, buttons: string[] = []) => {
          await expect(says).toHaveText(text);
          await expect(page.locator('.friend-banner button')).toHaveText(buttons);
          // Once without a card's details, once with them as far as they are shown.
          for (const card of ['.midline', '.bc-leader[data-zone="my-row"]']) {
            await page.locator(card).first().hover();
            if (card !== '.midline')
              await expect(page.locator('.dock')).toHaveCount(sections === 'off' ? 0 : 1);
            await expect
              .poll(() =>
                covered(page, [
                  '.turn-chip',
                  '.friend-banner p',
                  '.friend-banner button',
                  '#decision-title',
                  '.bar-btns button',
                ]),
              )
              .toEqual([]);
            // The log ends, and the details end, where the banner begins: its last line is in sight too.
            const over = () =>
              page.evaluate(() => {
                const top = document.querySelector('.friend-banner')!.getBoundingClientRect().top;
                return ['.log', '.dock'].filter(
                  (q) =>
                    (document.querySelector(q)?.getBoundingClientRect().bottom ?? 0) > top + 0.5,
                );
              });
            await expect.poll(over).toEqual([]);
          }
          await page.mouse.move(2, 2);
        };
        server.tellGame({ t: 'rewind-asked', by: 'Ben' });
        await inSight('Ben asks to rewind to their last decision.', ['Allow', 'Decline']);
        await page.getByRole('button', { name: 'Decline' }).click();
        await expect.poll(() => kinds(server.toGame)).toContain('rewind-answer');
        server.tellGame({ t: 'rewind-answered', accept: false });

        server.bensTurn();
        await expect(page.locator('.turn-chip')).toHaveText('Ben’s turn');
        server.waitsForBen(true);
        await inSight('Waiting for Ben…');
        server.waitsForBen(false, 4);
        await inSight('Ben is disconnected. Waiting for them to come back…', [
          'Keep waiting',
          'End game',
        ]);
        await page.getByRole('button', { name: 'End game' }).click();
        await expect.poll(() => kinds(server.toGame)).toContain('end');
        server.dropTable();
        await inSight('Connection lost. Trying to reconnect…');
        server.down = false;
        server.room = 'older';
        await inSight('Update to keep playing', ['Reload']);
      });

  test('the menu brings back the log and the card details, and offers no coach', async ({
    page,
  }) => {
    await agreeAndPick(page);
    server.start();
    await page.getByRole('button', { name: 'Remove the event log' }).click();
    await expect(page.locator('.log')).toHaveCount(0);
    await page.getByRole('button', { name: 'Game menu' }).click();
    await expect(page.getByRole('menuitem', { name: 'Show:' })).toHaveText([
      '✓ Show: Card details',
      'Show: Event log',
    ]);
    await page.getByRole('menuitem', { name: 'Show: Event log' }).click();
    await expect(page.locator('.log')).toBeVisible();
    await page.keyboard.press('c');
    await expect(page.locator('.coach')).toHaveCount(0);
  });

  // Playmat mode has no side panel: the banner floats above the bar.
  for (const [how, width, height] of [
    ['sideways', 1180, 820],
    ['upright', 1024, 1473],
  ] as const)
    test(`on the mat, ${how}, what the server says is in sight and in nothing's way`, async ({
      page,
    }) => {
      await page.setViewportSize({ width, height });
      await page.addInitScript(() => localStorage.setItem('optcg.playmat.v1', 'on'));
      await agreeAndPick(page);
      server.start();
      await expect(page.locator('.mat-bar')).toBeVisible();
      await seeNotes(page);
      const banner = page.locator('.mat-notes .friend-banner');
      const bar = page.locator('.mat-bar');
      // One of it, and nothing of it to see while there is nothing to say.
      await expect(page.locator('.friend-banner')).toHaveCount(1);
      await expect(banner.locator('p')).toHaveText('');
      expect((await page.locator('.friend-note').boundingBox())!.height).toBe(0);
      const inSight = async (text: string, buttons: string[] = []) => {
        await expect(banner.locator('p')).toHaveText(text);
        await expect(banner.locator('button')).toHaveText(buttons);
        await expect
          .poll(() =>
            covered(page, [
              '.friend-banner p',
              '.friend-banner button',
              '.mat-menu',
              '.mat-last',
              '.bar-btns button',
            ]),
          )
          .toEqual([]);
        // Whose turn it is stays in sight too.
        const note = (await page.locator('.friend-note').boundingBox())!;
        const turn = (await page.locator('.bar-label').boundingBox())!;
        expect(note.y + note.height <= turn.y || note.y >= turn.y + turn.height).toBe(true);
        for (const b of await banner.locator('button').all()) {
          const { width: w, height: h } = (await b.boundingBox())!;
          expect(Math.min(w, h)).toBeGreaterThanOrEqual(44);
        }
      };
      server.tellGame({ t: 'rewind-asked', by: 'Ben' });
      await inSight('Ben asks to rewind to their last decision.', ['Allow', 'Decline']);
      await banner.getByRole('button', { name: 'Allow' }).click();
      await expect
        .poll(() => server.toGame.at(-1))
        .toMatchObject({ t: 'rewind-answer', accept: true });
      server.tellGame({ t: 'rewind-answered', accept: false });

      // A friend's turn can be neither skipped nor stepped through.
      server.bensTurn();
      await expect(bar.locator('.bar-label')).toHaveClass(/opp|them/);
      await expect(bar.getByTestId('end-turn')).toHaveCount(0);
      await expect(page.getByRole('button', { name: /^(Skip|Next move|Pause)/ })).toHaveCount(0);
      server.waitsForBen(true);
      await inSight('Waiting for Ben…');
      server.waitsForBen(false, 4);
      await inSight('Ben is disconnected. Waiting for them to come back…', [
        'Keep waiting',
        'End game',
      ]);
      server.dropTable();
      await inSight('Connection lost. Trying to reconnect…');
      server.down = false;
      server.room = 'older';
      await inSight('Update to keep playing', ['Reload']);
    });

  test('the mat’s menu and log have what a friend game has; leaving asks', async ({ page }) => {
    await page.setViewportSize({ width: 1180, height: 820 });
    await page.addInitScript(() => localStorage.setItem('optcg.playmat.v1', 'on'));
    await agreeAndPick(page);
    server.start();
    const menu = page.getByRole('button', { name: 'Game menu' });
    await menu.click();
    await expect(page.getByRole('menuitem')).toHaveText([
      'Event log…',
      'Ask to rewind',
      'Keyboard shortcuts',
      'Fullscreen',
      'Settings…',
      'Concede…',
      'Leave',
    ]);
    await expect(page.getByRole('radiogroup', { name: 'AI speed' })).toHaveCount(0);
    await page.getByRole('menuitem', { name: 'Ask to rewind' }).click();
    await expect.poll(() => heard('rewind-ask')).toBe(1);
    await expect(page.locator('.mat-notes .friend-banner')).toContainText(
      'You asked Ben to rewind to your last decision.',
    );
    await menu.click();
    await page.getByRole('menuitem', { name: 'Event log…' }).click();
    const log = page.getByRole('dialog', { name: 'Event log' });
    await expect(log).toBeVisible();
    await expect(log.getByRole('button', { name: /rewind/i })).toHaveCount(0);
    await page.keyboard.press('Escape');

    // The switch in the menu: the banner goes to the side panel, and back.
    await menu.click();
    await page.getByRole('switch', { name: 'Playmat mode' }).click();
    await expect(page.locator('.rail .friend-banner')).toContainText('You asked Ben');
    await expect(page.locator('.friend-banner')).toHaveCount(1);
    await menu.click();
    await page.getByRole('switch', { name: 'Playmat mode' }).click();
    await expect(page.locator('.mat-notes .friend-banner')).toContainText('You asked Ben');

    server.goOn();
    await expect(page.locator('.bc[data-zone="hand"]').first()).toBeVisible();
    await menu.click();
    await page.getByRole('menuitem', { name: 'Leave' }).click();
    const question = page.getByRole('dialog', { name: 'Leave this game?' });
    await expect(question).toContainText('You can open it again from the Friends page.');
    await question.getByRole('button', { name: 'Leave game' }).click();
    await expect(page).toHaveURL(/\/friends$/);
  });

  test('the end on the mat has one way out, and a rematch says that it waits', async ({ page }) => {
    await page.setViewportSize({ width: 1180, height: 820 });
    await page.addInitScript(() => localStorage.setItem('optcg.playmat.v1', 'on'));
    await agreeAndPick(page);
    server.start();
    await expect(page.locator('.mat-bar')).toBeVisible();
    await seeNotes(page);
    server.finish('rules');
    const result = page.locator('.mat-bar');
    await expect(result.locator('.bar-label')).toHaveText(/^You (win|lose)$/);
    await expect(result.getByRole('button', { name: 'Home' })).toHaveCount(0);
    await result.getByRole('button', { name: 'Rematch' }).click();
    await expect(page.locator('.mat-notes .friend-banner')).toHaveText('Waiting for Ben…');

    await expect.poll(() => covered(page, ['.friend-banner p', '.bar-btns button'])).toEqual([]);
    // Nothing is lost by leaving now, so it does not ask.
    await result.getByRole('button', { name: 'Leave' }).click();
    await expect(page).toHaveURL(/\/friends$/);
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

/** Ana's game with Ben, which started before. */
const G1 = {
  id: 'g1',
  rival: 'Ben',
  format: 'standard',
  started: true,
  deckName: 'Franky · Standard',
};
/** Everything `kind` of what the open game has heard. */
const heard = (kind: string) => kinds(server.toGame).filter((t) => t === kind).length;

test('an old game’s rematch takes nothing of what is kept of a later game', async ({ page }) => {
  const g3 = { ...G1, id: 'g3' };
  await asAna(page, { game: g3 });
  server.endsWith('rules');
  await page.goto('friends/game/g1');
  await expect(page.locator('#decision')).toBeVisible();
  server.room = 'silent';
  server.tellGame({ t: 'rematch-ready', game: 'g2' });
  await expect(page).toHaveURL(/\/friends\/game\/g2$/);
  expect(await kept(page)).toMatchObject({ game: g3 });
});

test.describe('the end of a game', () => {
  /** The rows of History that are games with Ben. */
  const rows = (page: Page) =>
    page.getByTestId('history-table').locator('tbody tr').filter({ hasText: 'vs Ben' });
  const over = (page: Page) => page.locator('#decision').getByText('Game over');
  const review = (page: Page) => page.getByRole('button', { name: 'Review this game' });
  const leave = (page: Page) => page.getByRole('button', { name: 'Leave', exact: true });

  async function openAtTheEnd(page: Page) {
    await asAna(page, { game: G1 });
    server.room = 'playing';
    await page.goto('friends/game/g1');
    await expect(page.locator('#decision')).toBeVisible();
  }

  test('is saved at once, as one row however often it is opened, and the server hears so on leaving', async ({
    page,
  }) => {
    await openAtTheEnd(page);
    await expect(review(page)).toHaveCount(0);
    server.finish('rules');
    await expect(over(page)).toBeVisible();
    await expect(review(page)).toBeVisible();
    // Loading another page is not leaving.
    await page.goto('reviews?all=1');
    await expect(rows(page)).toHaveCount(1);
    await expect(rows(page)).toContainText('Franky · Standard');
    await expect(rows(page).getByRole('link', { name: /, vs Ben, .*Review\.$/ })).toBeVisible();
    const first = await rows(page).innerText();
    expect(heard('saved')).toBe(0);

    await page.goto('friends/game/g1');
    await expect(review(page)).toBeVisible();
    expect(heard('saved')).toBe(0);
    await leave(page).click();
    await expect(page).toHaveURL(/\/friends$/);
    await expect.poll(() => heard('saved')).toBe(1);

    await page.goto('friends/game/g1');
    await expect(review(page)).toBeVisible();
    await page.getByRole('button', { name: 'Leave the game (Home)' }).click();
    await expect.poll(() => heard('saved')).toBe(2);
    await page.goto('reviews?all=1');
    await expect(rows(page)).toHaveCount(1);
    expect(await rows(page).innerText()).toBe(first);
  });

  test('a rematch works after the save, which the server hears of when the new game is ready', async ({
    page,
  }) => {
    await openAtTheEnd(page);
    server.finish('rules');
    await expect(review(page)).toBeVisible();
    await page.locator('#rematch-btn').click();
    await expect(page.locator('.friend-game')).toContainText('Waiting for Ben…');
    await expect.poll(() => heard('rematch')).toBe(1);
    expect(heard('saved')).toBe(0);
    server.room = 'playing';
    server.tellGame({ t: 'rematch-ready', game: 'g2' });
    await expect(page).toHaveURL(/\/friends\/game\/g2$/);
    await expect(page.locator('#decision')).toBeVisible();
    expect(heard('saved')).toBe(1);
    // The server has both decks: this player's is the same one.
    expect(await kept(page)).toMatchObject({ game: { ...G1, id: 'g2' } });
  });

  test('one that could not be saved is not told as saved, and goes in when there is room', async ({
    page,
  }) => {
    await openAtTheEnd(page);
    server.finish('rules');
    await expect(review(page)).toBeVisible();
    await page.goto('reviews?all=1');
    await fillStore(page);
    await page.goto('friends/game/g1');
    await expect(over(page)).toBeVisible();
    await expect(page.getByRole('button', { name: 'Save this game' })).toBeVisible();
    await expect(review(page)).toHaveCount(0);
    // Under the board too, where the side panel has the foot of the page.
    await page.setViewportSize({ width: 1032, height: 1376 });
    await page.locator('.bc-leader[data-zone="my-row"]').first().hover();
    await expect(page.locator('.dock')).toBeVisible();
    await expect
      .poll(() => covered(page, ['.storage-notice .btn', '#decision-title', '.dec-foot button']))
      .toEqual([]);
    await leave(page).click();
    await expect(page).toHaveURL(/\/friends$/);
    await page.waitForTimeout(300);
    expect(heard('saved')).toBe(0);

    await page.goto('reviews?mode=delete');
    await expect(rows(page)).toHaveCount(0);
    await page
      .getByRole('checkbox', { name: /^Select / })
      .last()
      .check();
    await page.getByRole('button', { name: 'Delete selected (1)' }).click();
    await page.getByRole('button', { name: 'Delete', exact: true }).click();
    await expect(rows(page)).toHaveCount(1);
  });

  test('can be reviewed from its result screen, which stays connected', async ({ page }) => {
    await openAtTheEnd(page);
    server.finish('rules');
    await review(page).click();
    await expect(title(page)).toHaveText('Game review');
    await expect(main(page)).toContainText(', vs Ben');
    await expect(main(page)).not.toContainText('the AI');
    // The board as it stood: Ben sat there, no AI.
    await page
      .getByRole('button', { name: /^Study/ })
      .first()
      .click();
    await expect(page.locator('.opp-tag')).toHaveText('Ben');
    await expect(page.locator('.oppname')).not.toContainText('AI');
    await page.keyboard.press('Escape');
    await page.getByRole('button', { name: 'Back to the board' }).click();
    await expect(over(page)).toBeVisible();
    await expect(page).toHaveTitle('Friend game · OPTCG Sim');
    expect(heard('hello')).toBe(1);
    expect(heard('saved')).toBe(0);
  });

  test('ended by a player it is Unfinished', async ({ page }) => {
    await openAtTheEnd(page);
    server.finish('ended');
    await expect(review(page)).toBeVisible();
    await leave(page).click();
    await expect.poll(() => heard('saved')).toBe(1);
    await page.goto('reviews?all=1');
    await expect(rows(page)).toContainText('Unfinished against');
    await page.getByLabel('Result').selectOption('draw');
    await expect(main(page)).toContainText('No games match these filters.');
  });

  test('ended by an update it is kept if this device saw it, and says that it can’t be replayed', async ({
    page,
  }) => {
    await openAtTheEnd(page);
    await expect.poll(() => kept(page)).toMatchObject({ game: { seat: 'p1', turn: 0 } });
    server.goOn();
    await expect.poll(() => kept(page)).toMatchObject({ game: { seat: 'p1', turn: 5 } });
    // The page that was open is of the old build. The new one hears only how it ended.
    server.endsWith('updated');
    server.tellGame({ t: 'refused', code: 'update-required', message: 'Update to keep playing.' });
    await page.getByRole('button', { name: 'Reload' }).click();
    await expect(main(page)).toContainText('This game ended because the site was updated.');
    await review(page).click();
    await expect(main(page)).toContainText('Unfinished · turn 5 · against ');
    await expect(main(page)).toContainText(', vs Ben · Franky · Standard');
    await expect(main(page)).toContainText(
      'This game was played on an older version. You can read the review, but not replay it.',
    );
    await page.getByRole('button', { name: 'Back to the board' }).click();
    await leave(page).click();
    await expect.poll(() => heard('saved')).toBe(1);
    await page.goto('reviews?all=1');
    await expect(rows(page)).toHaveCount(1);
    await expect(rows(page)).toContainText('Unfinished against');
  });

  test('ended by an update before this device saw it, there is nothing to save', async ({
    page,
  }) => {
    await asAna(page, { game: { id: 'g1', rival: 'Ben', format: 'standard' } });
    server.endsWith('updated');
    await page.goto('friends/game/g1');
    await expect(main(page)).toContainText('This game ended because the site was updated.');
    await expect(review(page)).toHaveCount(0);
    await leave(page).click();
    await expect(page).toHaveURL(/\/friends$/);
    await page.goto('reviews?all=1');
    await expect(page.getByTestId('history-empty')).toBeVisible();
    expect(heard('saved')).toBe(0);
  });

  const ended = (page: Page) => main(page).locator('.friends-card').getByText('has ended.');
  const see = (page: Page) => page.getByRole('link', { name: 'See the result' });

  for (const how of ['rules', 'ended', 'updated'] as const)
    test(`that came while this device was away can be seen from Friends, and is saved: ${how}`, async ({
      page,
    }) => {
      // Ana plays on turn 0, and closes the page.
      await openAtTheEnd(page);
      await expect.poll(() => kept(page)).toMatchObject({ game: { seat: 'p1' } });
      await page.goto('settings');
      server.endsWith(how);
      server.playing(undefined);
      await page.goto('friends');
      await expect(ended(page)).toHaveText('Your game with Ben has ended.');
      await expect(main(page)).not.toContainText('still open');
      // Not by itself, and not only once.
      await page.reload();
      await expect(ended(page)).toBeVisible();
      await expect(page).toHaveURL(/\/friends$/);

      await see(page).click();
      await expect(page).toHaveURL(/\/friends\/game\/g1$/);
      await expect(review(page)).toBeVisible();
      if (how === 'updated')
        await expect(main(page)).toContainText('This game ended because the site was updated.');
      else await expect(over(page)).toBeVisible();
      await leave(page).click();
      await expect(page).toHaveURL(/\/friends$/);
      await expect(row(page, 'Ben')).toContainText('Online');
      await expect(see(page)).toHaveCount(0);
      expect(await kept(page)).not.toHaveProperty('game');
      await expect.poll(() => heard('saved')).toBe(1);
      await page.goto('reviews?all=1');
      await expect(rows(page)).toHaveCount(1);
      await expect(rows(page)).toContainText('Franky · Standard');
    });

  test('that the updated server can’t show any more still says who won', async ({ page }) => {
    await openAtTheEnd(page);
    await expect.poll(() => kept(page)).toMatchObject({ game: { seat: 'p1' } });
    server.noBoard = true;
    server.endsWith('rules');
    await page.reload();
    await expect(main(page)).toContainText(/You (won this game against|lost this game to) Ben\./);
    await expect(main(page)).toContainText('so the final board can’t be shown.');
    await expect(main(page)).not.toContainText('ended because');
    await expect(review(page)).toBeVisible();
  });

  test('that comes while Friends is open is said there, and the keyboard stays where it is', async ({
    page,
  }) => {
    await openAtTheEnd(page);
    server.playing('g1');
    // (Nothing is dealt yet, so it does not ask.)
    await page.getByRole('button', { name: 'Leave the game (Home)' }).click();
    const back = page.getByRole('link', { name: 'Return to game' });
    await back.focus();
    server.endsWith('ended');
    server.free();
    await expect(ended(page)).toBeVisible();
    await expect(page.getByRole('status').filter({ hasText: 'has ended.' })).toHaveCount(1);
    await expect(see(page)).toBeFocused();
    await expect(back).toHaveCount(0);
  });

  test('is not said again to a player who has seen it, however they left', async ({ page }) => {
    await openAtTheEnd(page);
    server.playing('g1');
    server.finish('rules');
    // It is saved by then.
    await expect(review(page)).toBeVisible();
    // Closed, not left. The group is late to hear of it.
    await page.goto('friends');
    await expect(row(page, 'Ben')).toContainText('Playing');
    server.free();
    await expect(row(page, 'Ben')).toContainText('Online');
    await expect(see(page)).toHaveCount(0);
    expect(await kept(page)).not.toHaveProperty('game');
  });

  test('counts as seen only once the game is safe, or was found not to be', async ({ page }) => {
    // A database that never answers: the page is closed before there is even a copy.
    await page.addInitScript(() => {
      if (sessionStorage.getItem('answers')) return;
      const get = IDBObjectStore.prototype.get;
      IDBObjectStore.prototype.get = function (key) {
        return this.name === 'games' ? ({} as IDBRequest) : get.call(this, key);
      };
    });
    await openAtTheEnd(page);
    server.finish('rules');
    await expect(over(page)).toBeVisible();
    await page.waitForTimeout(300);
    expect(await kept(page)).toMatchObject({ game: { id: 'g1' } });
    expect(await kept(page)).not.toHaveProperty('game.seenEnd');

    await page.evaluate(() => sessionStorage.setItem('answers', '1'));
    await page.goto('friends');
    await see(page).click();
    await expect(review(page)).toBeVisible();
    expect(await kept(page)).toMatchObject({ game: { id: 'g1', seenEnd: true } });
    await page.goto('reviews?all=1');
    await expect(rows(page)).toHaveCount(1);
  });

  test('does not count as seen if this device could keep it nowhere', async ({ page }) => {
    // Neither the database nor localStorage takes a game; the few words about the group go in.
    await page.addInitScript(() => {
      if (sessionStorage.getItem('room')) return;
      const { put } = IDBObjectStore.prototype;
      IDBObjectStore.prototype.put = function (...args) {
        if (this.name === 'games') throw new DOMException('full', 'QuotaExceededError');
        return put.apply(this, args);
      };
      const { setItem } = Storage.prototype;
      Storage.prototype.setItem = function (key, value) {
        if (key.startsWith('optcg-sim.pending-save.'))
          throw new DOMException('full', 'QuotaExceededError');
        setItem.call(this, key, value);
      };
    });
    await openAtTheEnd(page);
    server.finish('rules');
    await expect(page.getByRole('button', { name: 'Save this game' })).toBeVisible();
    await page.waitForTimeout(300);
    expect(await kept(page)).not.toHaveProperty('game.seenEnd');

    await page.evaluate(() => sessionStorage.setItem('room', '1'));
    await page.goto('friends');
    await see(page).click();
    await expect(review(page)).toBeVisible();
    expect(await kept(page)).toMatchObject({ game: { id: 'g1', seenEnd: true } });
  });

  test('of a game the server no longer has: says so, once', async ({ page }) => {
    await asAna(page, { game: { ...G1, seat: 'p1', turn: 3 } });
    server.room = 'gone';
    await page.goto('friends');
    await see(page).click();
    await expect(main(page)).toContainText('This game is over, and its result isn’t kept anymore.');
    await expect(review(page)).toHaveCount(0);
    await expect.poll(() => kept(page)).not.toHaveProperty('game');
    await leave(page).click();
    await expect(row(page, 'Ben')).toContainText('Online');
    await expect(see(page)).toHaveCount(0);
  });

  test('of one called off before it started is not said', async ({ page }) => {
    await asAna(page, { game: { id: 'g1', rival: 'Ben', format: 'standard' } });
    await page.goto('friends');
    await expect(row(page, 'Ben')).toContainText('Online');
    await expect(see(page)).toHaveCount(0);
    expect(await kept(page)).not.toHaveProperty('game');
  });

  test('the server hears of it whatever way the player leaves, once', async ({ page }) => {
    await asAna(page, { game: G1 });
    server.endsWith('rules');
    await page.goto('friends');
    await expect(row(page, 'Ben')).toBeVisible();
    const open = async () => {
      await page.evaluate(() => {
        history.pushState(null, '', '/optcg-sim/friends/game/g1');
        dispatchEvent(new PopStateEvent('popstate'));
      });
      await expect(review(page)).toBeVisible();
    };
    await open();
    await page.goBack();
    await expect(page).toHaveURL(/\/friends$/);
    await expect.poll(() => heard('saved')).toBe(1);
    // A header link in the review.
    await open();
    await review(page).click();
    await page.getByRole('banner').getByRole('link', { name: 'Decks' }).click();
    await expect(page).toHaveURL(/\/decks$/);
    await expect.poll(() => heard('saved')).toBe(2);
    await page.waitForTimeout(300);
    expect(heard('saved')).toBe(2);
  });

  test('the server does not hear of one that is only in memory', async ({ page }) => {
    await page.addInitScript(() =>
      Object.defineProperty(window, 'indexedDB', { value: undefined }),
    );
    await openAtTheEnd(page);
    server.finish('rules');
    await expect(review(page)).toBeVisible();
    await leave(page).click();
    await expect(page).toHaveURL(/\/friends$/);
    await page.waitForTimeout(300);
    expect(heard('saved')).toBe(0);
  });
});

test.describe('a site that is newer than the server', () => {
  // For some minutes after every release: the site goes out first (.github/workflows/deploy.yml).
  test('says "Update", and never reloads or connects again by itself', async ({ page }) => {
    let loads = 0;
    page.on('load', () => loads++);
    server.room = 'older';
    await asAna(page, { game: { id: 'g1', rival: 'Ben', format: 'standard', started: true } });
    await page.goto('friends/game/g1');
    await expect(main(page)).toContainText('Update to keep playing');
    // The first pause before a new attempt would be a second, the next one two.
    await page.waitForTimeout(3500);
    expect([loads, server.addresses.length]).toEqual([1, 1]);
    // Pressed too early it is the same page again, once, and the game is not lost.
    await page.getByRole('button', { name: 'Reload' }).click();
    await expect.poll(() => server.addresses.length).toBe(2);
    await expect(main(page)).toContainText('Update to keep playing');
    await page.waitForTimeout(1500);
    expect([loads, server.addresses.length]).toEqual([2, 2]);
    expect(await kept(page)).toMatchObject({ game: { id: 'g1', rival: 'Ben' } });
    // The server is new too now.
    server.room = 'playing';
    await page.getByRole('button', { name: 'Reload' }).click();
    await expect(page.locator('#decision')).toBeVisible();
    expect([loads, server.addresses.length]).toEqual([3, 3]);
  });
});

test.describe('every other page', () => {
  test('nothing is sent before joining, and About and Settings say what is after', async ({
    page,
  }) => {
    await page.goto('about');
    await expect(main(page)).toContainText(
      'Nothing is sent to it unless you join a friends group.',
    );
    await expect(main(page)).not.toContainText('no server of ours');
    await page.goto('settings');
    await expect(main(page)).toContainText('is also on the friends server, for up to 7 days');
    await page.goto(`friends#k=${SECRET}`);
    await page.getByLabel('Your name').fill('Ana');
    expect(server.addresses).toEqual([]);
    await page.getByRole('button', { name: 'Join' }).click();
    await expect.poll(() => server.addresses.length).toBe(1);
  });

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
    await expect(title(page)).toContainText(' against ');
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
