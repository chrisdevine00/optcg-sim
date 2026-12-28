/**
 * The friends pages as they are shown. The markup is rendered to a string; what a press does is in
 * lobby.test.ts, and both together were run in a browser.
 */
import { readFileSync } from 'node:fs';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { SEALED_LEADER } from '@optcg/engine';
import type { GroupServerMsg, Member } from '../../../server/src/protocol.ts';
import { refusal } from '../../../server/src/refusals.ts';
import { App } from '../../src/App.tsx';
import type { SavedDeck } from '../../src/decks/store.ts';
import { deckChoices, Decks, leftOut } from '../../src/friends/DeckPick.tsx';
import FriendsRoute, { LobbyView } from '../../src/friends/FriendsRoute.tsx';
import { Lobby } from '../../src/friends/lobby.ts';
import { keepGroup, openLink, resetGroupForTests, takeLink } from '../../src/friends/membership.ts';
import { Header } from '../../src/Header.tsx';
import { DECKS, TRAINING_DECKS } from '../../src/play/setup/decks.ts';
import { DataSection } from '../../src/settings/DataSection.tsx';
import { FriendsSection } from '../../src/settings/FriendsSection.tsx';
import type { SealedEvent } from '../../src/sealed/store.ts';
import { cardMap } from '../support.ts';
import { FakeSocket } from './fake-socket.ts';
import { fakeWindow, type FakeWindow } from './fake-window.ts';

const URL_ = 'https://friends.test';
const SECRET = 'made-up-secret';
const NOT_NOW = "Friend play isn't available right now. Try again later.";

let win: FakeWindow;
beforeEach(() => {
  FakeSocket.install();
  win = fakeWindow();
  resetGroupForTests();
});
afterEach(() => vi.unstubAllGlobals());

/** What is read on the page. */
const words = (html: string) =>
  html
    .replace(/<[^>]+>/g, ' ')
    .replace(/&#x27;/g, "'")
    .replace(/\s+/g, ' ')
    .trim();
const page = (path = '/friends', url = URL_) =>
  renderToStaticMarkup(createElement(FriendsRoute, { path, url }));

const member = (name: string, more: Partial<Member> = {}): Member => ({
  name,
  online: true,
  playing: false,
  ...more,
});

describe('/friends', () => {
  it('without a group: says how to get a link, and connects to nothing', () => {
    const html = page();
    expect(html).toContain('<h1 id="page-title" tabindex="-1">Friends</h1>');
    expect(words(html)).toContain("You need your group's link");
    expect(html).toContain('Paste a group link');
    expect(FakeSocket.all).toHaveLength(0);
  });

  it('in a build without a server: says so, whatever this device has', () => {
    for (const joined of [false, true]) {
      if (joined) {
        openLink(SECRET);
        keepGroup(SECRET, { token: 't', name: 'Ana' });
      }
      for (const path of ['/friends', '/friends/game/g'])
        expect(words(page(path, '')), path).toContain(NOT_NOW);
      expect(words(page('/friends', ''))).toBe(`Friends ${NOT_NOW}`);
    }
    expect(FakeSocket.all).toHaveLength(0);
  });

  it('with a link: asks for a name, and the secret is not on the page', () => {
    win.goTo(`/optcg-sim/friends#k=${SECRET}`);
    takeLink();
    const html = page();
    expect(html).toMatch(/<label for="([^"]+)">Your name<\/label><input id="\1"/);
    expect(html).not.toContain(SECRET);
    expect(words(html)).toContain('1 to 20 characters');
  });

  it('with a link for another group: asks first', () => {
    openLink(SECRET);
    keepGroup(SECRET, { token: 't', name: 'Ana' });
    openLink('another');
    const text = words(page());
    expect(text).toContain("You're in a group as Ana.");
    expect(text).toContain('Join the new group Stay in my group');
  });

  it('says it when this device cannot remember the group', () => {
    win.block();
    openLink(SECRET);
    expect(words(page())).toContain("This device can't remember the group.");
  });
});

describe('the group', () => {
  const view = (lobby: Lobby) =>
    renderToStaticMarkup(createElement(LobbyView, { lobby, secret: SECRET, onLink: vi.fn() }));

  function inGroup(...then: GroupServerMsg[]) {
    openLink(SECRET);
    const lobby = new Lobby(URL_, SECRET, vi.fn());
    lobby.join('Ana');
    FakeSocket.last.open();
    for (const msg of then) FakeSocket.last.say(msg);
    return lobby;
  }
  const welcome = (members: Member[], game?: string): GroupServerMsg => ({
    t: 'welcome',
    token: 't',
    me: 'Ana',
    members,
    ...(game ? { game } : {}),
  });

  it('a refused name comes back in the field, with what is wrong with it', () => {
    const html = view(inGroup(refusal('limit')));
    expect(html).toMatch(/<input[^>]* value="Ana"/);
    expect(words(html)).toContain('This group is full.');
  });

  it('is shown after joining: who is there, and whom to challenge', () => {
    const html = view(
      inGroup(
        welcome([
          member('Ana'),
          member('Zoe', { online: false }),
          member('Cleo', { online: false, playing: true }),
          member('Ben'),
        ]),
      ),
    );
    expect(words(html)).toContain("You're in the group as Ana .");
    expect([...html.matchAll(/data-member="(\w+)"/g)].map((m) => m[1])).toEqual([
      'Ben',
      'Cleo',
      'Zoe',
    ]);
    expect(html.match(/aria-label="Challenge \w+"/g)).toEqual(['aria-label="Challenge Ben"']);
    expect(words(html)).toContain('Ben Online Challenge Cleo Playing Zoe Offline');
  });

  it('shows challenges to and from this player', () => {
    const html = view(
      inGroup(
        welcome([member('Ana'), member('Ben'), member('Cleo')]),
        { t: 'challenged', challenge: '1', from: 'Ben', to: 'Ana', format: 'standard' },
        { t: 'challenged', challenge: '2', from: 'Ana', to: 'Cleo', format: 'extra' },
      ),
    );
    expect(words(html)).toContain('Ben challenges you to a Standard game. Accept Decline');
    expect(words(html)).toContain('Waiting for Cleo to answer… Extra Regulation Cancel');
    // Told politely, once.
    expect(html).toContain('role="status">Ben challenges you to a Standard game.</p>');
    expect(html).not.toContain('role="alert">B');
  });

  it('leads back to a game, by name if it can', () => {
    openLink(SECRET);
    keepGroup(SECRET, { game: { id: 'g1', rival: 'Ben' } });
    const both = [member('Ana', { playing: true }), member('Ben', { playing: true })];
    const html = view(inGroup(welcome(both, 'g1')));
    expect(words(html)).toContain('Your game with Ben is still open. Return to game');
    expect(html).toContain('/friends/game/g1"');
    expect(words(view(inGroup(welcome(both, 'g2'))))).toContain('You have a game open.');
  });

  it('leads to the result of a game that ended without this device, and says so politely', () => {
    openLink(SECRET);
    const free = [member('Ana'), member('Ben')];
    for (const [rival, text] of [
      ['Ben', 'Your game with Ben has ended.'],
      [undefined, 'Your last game has ended.'],
    ] as const) {
      keepGroup(SECRET, { game: { id: 'g1', started: true, ...(rival ? { rival } : {}) } });
      const html = view(inGroup(welcome(free)));
      expect(words(html)).toContain(`${text} See the result`);
      expect(html).toContain('/friends/game/g1"');
      expect(html).not.toContain('Return to game');
      // In the part of the page that is always there.
      expect(html).toMatch(new RegExp(`<div role="status">.*${text}</p></div>`));
      expect(html).toContain('aria-label="Challenge Ben"');
    }
  });

  it('says that a seat in an open game is lost with the group, wherever the group can be', () => {
    const LOST = 'If your game with a friend is still open, this device loses its seat in it.';
    win.block();
    openLink(SECRET);
    const both = [member('Ana', { playing: true }), member('Ben', { playing: true })];
    expect(words(view(inGroup(welcome(both)))).includes(LOST)).toBe(false);
    expect(words(view(inGroup(welcome(both, 'g1'))))).toContain(`each time you come here. ${LOST}`);
    openLink('another');
    expect(words(page())).toContain(`you need its link. ${LOST}`);
  });

  it.each([
    ['bad-link', "This group link doesn't work. Ask the person who shared it for a new one."],
    ['update-required', 'Update to play'],
  ] as const)('refused with %s: says so', (code, text) => {
    const html = view(inGroup(refusal(code)));
    expect(words(html)).toContain(text);
    expect(html).toContain(code === 'bad-link' ? 'Paste a group link' : '>Reload</button>');
  });

  it('a name that is refused: the message is at the field', () => {
    const html = view(inGroup(refusal('limit')));
    const id = /aria-describedby="\S+ (\S+)"/.exec(html)![1];
    expect(html).toContain(`id="${id}" role="alert">This group is full.</p>`);
    expect(html).toContain('aria-invalid="true"');
  });

  it('a server that cannot be reached', () => {
    vi.useFakeTimers();
    openLink(SECRET);
    const lobby = new Lobby(URL_, SECRET, vi.fn());
    lobby.join('Ana');
    FakeSocket.last.break();
    expect(words(view(lobby))).toContain(NOT_NOW);
    lobby.close();
    vi.useRealTimers();
  });
});

describe('every other page', () => {
  it('has a Friends link on a device that joined, and otherwise is as before', () => {
    const before = renderToStaticMarkup(createElement(App));
    expect(before).not.toMatch(/friend/i);
    openLink(SECRET);
    expect(renderToStaticMarkup(createElement(App))).toBe(before);
    keepGroup(SECRET, { token: 't', name: 'Ana' });
    const after = renderToStaticMarkup(createElement(App));
    expect(after.replace(/<a [^>]*>Friends<\/a>/, '')).toBe(before);
    expect(after).toContain('/friends"');
    // Not even with a server that is there: it is not asked.
    expect(FakeSocket.all).toHaveLength(0);
  });

  it('loads nothing of the friends pages', () => {
    const read = (f: string) => readFileSync(new URL(`../../src/${f}`, import.meta.url), 'utf8');
    for (const f of ['App.tsx', 'Header.tsx', 'main.tsx', 'settings/DataSection.tsx'])
      for (const [, what] of read(f).matchAll(/^import .* from '(\S*friends\/\S*)';$/gm))
        expect(what, f).toMatch(/\/(membership|config)\.ts$/);
    expect(read('friends/membership.ts')).not.toMatch(/^import (?!type)/m);
    expect(read('App.tsx')).toContain("lazy(() => import('./friends/FriendsRoute.tsx'))");
    // The game and the decks come with a game, not with the list of friends.
    expect(read('friends/FriendsRoute.tsx')).toContain(
      "lazy(() => import('./FriendGamePage.tsx'))",
    );
  });

  it('takes the link out of the address before the page is made', () => {
    const main = readFileSync(new URL('../../src/main.tsx', import.meta.url), 'utf8');
    expect(main.indexOf('takeLink();')).toBeGreaterThan(0);
    expect(main.indexOf('takeLink();')).toBeLessThan(main.indexOf('applyCardBacks();'));
    expect(main.indexOf('takeLink();')).toBeLessThan(main.indexOf('createRoot('));
  });

  it('Settings says nothing of friends to a device without a group', () => {
    const html = renderToStaticMarkup(
      createElement(DataSection, { say: vi.fn(), onChanged: vi.fn() }),
    );
    expect(html).not.toMatch(/friend/i);
  });
  it('Settings leads to Friends in a build with a server, joined or not, and only there', () => {
    const section = (url: string) => renderToStaticMarkup(createElement(FriendsSection, { url }));
    expect(section('')).toBe('');
    const before = section(URL_);
    expect(before).toMatch(/<h2[^>]*>Friends<\/h2>/);
    expect(before).toContain('/friends"');
    expect(words(before)).toContain("paste your group's link");
    openLink(SECRET);
    keepGroup(SECRET, { token: 't', name: 'Ana' });
    expect(section(URL_)).toBe(before);
  });
  it('the header marks the page', () => {
    openLink(SECRET);
    keepGroup(SECRET, { token: 't', name: 'Ana' });
    const labels = [...renderToStaticMarkup(createElement(Header)).matchAll(/>([^<]+)<\/a>/g)];
    expect(labels.map((m) => m[1]).slice(1, 5)).toEqual(['Home', 'Play', 'Friends', 'Learn']);
  });
});

describe('the deck pick', () => {
  const cards = cardMap();
  const list = DECKS[0]!;
  const saved = (id: string, more: Partial<SavedDeck> = {}): SavedDeck => ({
    id: `saved:${id}`,
    name: id,
    leader: list.spec.leader,
    main: [...list.spec.main],
    format: 'standard',
    art: {},
    updatedAt: '2026-12-01T00:00:00Z',
    ...more,
  });
  /** Legal once: its cards have left Standard. */
  const old = saved('old', {
    leader: 'ST01-001',
    main: [...cards.values()]
      .filter((c) => c.category === 'Character' && /^(ST01|OP01)-/.test(c.id))
      .filter((c) => c.colors.join() === cards.get('ST01-001')!.colors.join())
      .flatMap((c) => [c.id, c.id, c.id, c.id])
      .slice(0, 50),
  });
  const names = (format: 'standard' | 'extra', decks: SavedDeck[]) =>
    deckChoices(format, cards, decks, [])
      .legal.filter((c) => c.row.group === 'yours')
      .map((c) => c.send.name);

  it('leaves out the decks that are not legal in the format, and says how many', () => {
    const decks = [
      saved('good'),
      old,
      saved('short', { main: [] }),
      saved('none', { leader: null }),
    ];
    expect(names('standard', decks)).toEqual(['good']);
    expect(names('extra', decks).sort()).toEqual(['good', 'old']);
    const c = deckChoices('standard', cards, decks, []);
    expect(c.yours).toBe(3);
    expect(leftOut({ ...c, builtIn: 0 }, 'standard')).toBe(
      "Left out: 3 of your decks. They aren't legal in Standard.",
    );
    expect(leftOut({ legal: [], yours: 0, builtIn: 1 }, 'extra')).toBe(
      "Left out: 1 built-in list. It isn't legal in Extra Regulation.",
    );
    expect(leftOut({ legal: [], yours: 0, builtIn: 0 }, 'extra')).toBeNull();
  });

  it('shows the player’s own first, then the built-in lists, each as the server will get it', () => {
    const { legal } = deckChoices('standard', cards, [saved('mine')], []);
    expect(legal[0]!.send).toEqual({ name: 'mine', deck: list.spec });
    expect(legal.length).toBeGreaterThan(TRAINING_DECKS.length);
    expect(legal.every((c) => c.send.pool === undefined)).toBe(true);
    const html = renderToStaticMarkup(
      createElement(Decks, {
        format: 'standard',
        cards,
        saved: [saved('mine')],
        events: [],
        onPick: vi.fn(),
      }),
    );
    expect(html.indexOf('Play this deck: mine')).toBeGreaterThan(0);
    expect(html.indexOf('Your decks')).toBeLessThan(html.indexOf('Tournament decks'));
  });

  it('in Sealed offers sealed decks alone, with the cards they were built from', () => {
    const pool = [...cards.values()]
      .filter((c) => c.id.startsWith('OP18-') && c.category === 'Character')
      .slice(0, 72)
      .map((c) => c.id);
    const event = (id: string, deck: string[]): SealedEvent => ({
      id,
      set: 'OP-18',
      seed: 1,
      createdAt: '2026-12-05T12:00:00Z',
      tier: 'pirate',
      packs: [pool.slice(0, 36), pool.slice(36)],
      opened: 2,
      deck,
      opponents: [],
      started: true,
    });
    const events = [event('a', pool.slice(0, 40)), event('b', [])];
    const c = deckChoices('sealed', cards, [saved('mine')], events);
    expect(c.legal.map((x) => x.send)).toEqual([
      {
        name: 'Sealed deck · OP-18',
        deck: { leader: SEALED_LEADER, main: pool.slice(0, 40) },
        pool,
      },
    ]);
    expect(leftOut(c, 'sealed')).toBe(
      "Left out: 1 of your sealed decks. It isn't legal in Sealed.",
    );
    const none = renderToStaticMarkup(
      createElement(Decks, { format: 'sealed', cards, saved: [], events: [], onPick: vi.fn() }),
    );
    expect(none).toContain('/sealed"');
    expect(none).not.toContain('/decks"');
  });
});
