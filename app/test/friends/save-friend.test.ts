/**
 * Finished friend games in the store: saved once and as they were, played again from their record, and in
 * no record of play against the AI. When they are saved, and what the server hears of it, is in
 * app/e2e-friends.
 */
import { IDBFactory } from 'fake-indexeddb';
import { afterEach, beforeAll, describe, expect, it, vi } from 'vitest';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import type { PlayerId } from '@optcg/engine';
import { seedRng, verifyReplay } from '@optcg/engine';
import { ReviewJob, reviewRecord } from '@optcg/ai/review';
import * as drillAi from '../../src/drills/ai.ts';
import { flagBank } from '../../src/drills/intake.ts';
import { materialise } from '../../src/drills/materialise.ts';
import type { GameServerMsg } from '../../../server/src/protocol.ts';
import { friendSource, useSavedGame, type SavedGame } from '../../src/friends/save-friend.ts';
import { FriendLink } from '../../src/friends/friend-link.ts';
import {
  resultWords,
  rowLabel,
  visibleRows,
  NO_FILTERS,
  type Row,
} from '../../src/history/model.ts';
import { exclusionOf, lessonInfo, winRates } from '../../src/progress/derive.ts';
import { emptyProgress } from '../../src/progress/store.ts';
import { GameController } from '../../src/play/game/controller.ts';
import { GameSaver, metaFrom, type SaveSource } from '../../src/play/save-game.ts';
import { playerWord } from '../../src/play/review/model.ts';
import { cardIdsOf, INERT_AI, restoreConfig } from '../../src/play/review/restore.ts';
import { recordOf, roundResults, sealedDeckId } from '../../src/sealed/model.ts';
import type { SealedEvent } from '../../src/sealed/store.ts';
import { GameSession, type SessionRecord } from '../../src/session/index.ts';
import { exportGame, readImportFile } from '../../src/store/data.ts';
import { IdbStore } from '../../src/store/idb.ts';
import {
  MemoryStore,
  setStore,
  StoreQuotaError,
  type GameMeta,
  type ReviewStore,
} from '../../src/store/index.ts';
import { flushStashed, isWaiting, resetPendingForTests } from '../../src/store/pending.ts';
import { liveness, STALE_COPY, staleCopyOf } from '../../src/store/staleness.ts';
import { parseExport, sanitizeGame } from '../../src/store/validate.ts';
import { matchupRows, records } from '../../src/train/model.ts';
import { FakeStorage, storedGame, storedReview } from '../store-support.ts';
import { cardMap, lookup } from '../support.ts';
import { FakeSocket } from './fake-socket.ts';
import { HELLO, NAMES, playOn, serverGame, SocketRoom } from './support.ts';

const GAME_ID = 'ab'.repeat(32);
const noop = () => undefined;
/** What crosses a file: the text and back. */
const wire = <T>(x: T): T => JSON.parse(JSON.stringify(x)) as T;

function finished(seed: number): GameSession {
  const game = serverGame(seed);
  playOn(game, seedRng(seed));
  return game;
}
/** A game both players left in the middle. */
function halfway(seed: number, actions = 60): GameSession {
  const game = serverGame(seed);
  playOn(game, seedRng(seed), (g) => g.actionCount >= actions);
  return game;
}

type Over = Extract<GameServerMsg, { t: 'over' }>;
const LINK = {
  url: 'https://friends.test',
  token: HELLO.token,
  stamp: HELLO.stamp,
  gameId: GAME_ID,
  cards: new Map(cardMap()),
  onRematch: noop,
};
const links: FriendLink[] = [];
afterEach(() => {
  for (const link of links.splice(0)) link.close();
  resetPendingForTests();
  vi.unstubAllGlobals();
});
/** `seat`'s own device, connected to this game. */
function deviceOf(
  seat: PlayerId,
  room: SocketRoom,
  change: (over: Over) => Over = (over) => over,
): FriendLink {
  const link = new FriendLink(LINK);
  links.push(link);
  link.open();
  const ws = room.join(seat);
  const say = ws.say.bind(ws);
  ws.say = (msg) => say(typeof msg === 'object' && msg.t === 'over' ? change(msg) : msg);
  room.takeAll(seat);
  return link;
}
/** What `seat`'s device saves of this game. */
function sourceFor(
  game: GameSession,
  seat: PlayerId = 'p1',
  end?: 'ended',
  deckName?: string,
): SaveSource {
  FakeSocket.install();
  const room = new SocketRoom(game);
  const link = deviceOf(seat, room);
  if (end) room.finish(end);
  return friendSource(link, { deckName })!;
}

const saverOn = (
  store: ReviewStore,
  at = 1000,
  errors: unknown[] = [],
  ls: Storage | null = null,
) =>
  new GameSaver(
    () => store,
    () => at,
    (e) => errors.push(e),
    ls,
  );
const done = finished(2);

describe('a finished friend game', () => {
  it('is saved with the friend’s name and no AI tier, from the seat this player had', async () => {
    const store = new MemoryStore();
    const src = sourceFor(done, 'p2', undefined, 'Franky · Standard');
    const id = await saverOn(store).observe({}, src);
    const game = (await store.getGame(id!))!;
    const { winner } = done.view('p1').result as { winner: PlayerId };
    expect(game.meta).toMatchObject({
      mode: 'friend',
      opponentName: NAMES.p1,
      me: 'p2',
      result: winner === 'p2' ? 'won' : 'lost',
      deckName: 'Franky · Standard',
      tags: [],
      endedAt: 1000,
      turns: done.view('p1').turn.number,
    });
    expect(game.meta).not.toHaveProperty('tier');
    const leader = (p: PlayerId) => {
      const { start } = done.exportRecord();
      return 'setup' in start ? cardMap().get(start.setup.decks[p].leader)!.name : '';
    };
    expect([game.meta.myLeader, game.meta.opponentLeader]).toEqual([leader('p2'), leader('p1')]);
    expect(game.record).toEqual(wire(done.exportRecord()));
  });

  it('is not there before its end: nothing of it can be asked for', () => {
    FakeSocket.install();
    const link = deviceOf('p1', new SocketRoom(halfway(4)));
    expect(friendSource(link, { seat: 'p1', turn: 3 })).toBeNull();
  });

  it('has its id from the game, so a repeat finds it and changes nothing', async () => {
    const store = new MemoryStore();
    const id = (await saverOn(store, 1000).observe({}, sourceFor(done)))!;
    expect(id).toContain(GAME_ID);
    const row = (await store.getGame(id))!;
    // What happened to the row since: a tag of its own, a review.
    const later = { ...row, meta: { ...row.meta, tags: ['Mine'] } };
    await store.saveGame(later);
    await store.saveReview(storedReview(id));
    // Another visit, another page load.
    expect(await saverOn(store, 9000).observe({}, sourceFor(done))).toBe(id);
    expect(await store.listGames()).toHaveLength(1);
    expect(await store.getGame(id)).toEqual(later);
    expect(await store.getReview(id)).toEqual(storedReview(id));
  });

  it('told twice at once is still one row', async () => {
    const store = new MemoryStore();
    const save = vi.spyOn(store, 'saveGame');
    const saver = saverOn(store);
    const src = sourceFor(done);
    const [a, b] = await Promise.all([saver.observe({}, src), saver.observe({}, src)]);
    expect(a).toBe(b);
    expect(save).toHaveBeenCalledTimes(1);
  });

  it('that was deleted from History comes back when it is opened again', async () => {
    const store = new MemoryStore();
    const saver = saverOn(store);
    const src = sourceFor(done);
    const id = (await saver.observe({}, src))!;
    await store.deleteGame(id);
    expect(await saver.observe({}, src)).toBe(id);
    expect(await store.listGames()).toHaveLength(1);
  });

  it('at the cap is not saved, deletes nothing, and is saved with its first date later', async () => {
    const store = await IdbStore.open(new IDBFactory(), 1);
    await store.saveGame(storedGame('g1', 5, done.exportRecord()));
    const errors: unknown[] = [];
    const ls = new FakeStorage();
    const src = sourceFor(done);
    expect(await saverOn(store, 1000, errors, ls).observe({}, src)).toBeNull();
    expect(errors[0]).toBeInstanceOf(StoreQuotaError);
    expect((await store.listGames()).map((g) => g.id)).toEqual(['g1']);
    // Another page load: only the copy in localStorage is left.
    resetPendingForTests();
    await store.deleteGame('g1');
    const id = await saverOn(store, 9000, errors, ls).observe({}, src);
    expect((await store.getGame(id!))!.meta.endedAt).toBe(1000);
    expect(ls.length).toBe(0);
  });

  it('a visit while saving is off puts nothing over the row, at the next start or later', async () => {
    const store = await IdbStore.open(new IDBFactory());
    const id = (await saverOn(store).observe({}, sourceFor(done)))!;
    const row = (await store.getGame(id))!;
    const mine = { ...row, meta: { ...row.meta, deckName: 'Mine', tags: ['Mine'] } };
    await store.saveGame(mine);
    // The database took too long to open: the game is not found, and is kept as if it were new.
    const ls = new FakeStorage();
    expect(await saverOn(new MemoryStore(), 9000, [], ls).observe({}, sourceFor(done))).toBe(id);
    expect(ls.length).toBe(1);
    resetPendingForTests();
    expect(await flushStashed(store, ls)).toBe(0);
    expect(await store.getGame(id)).toEqual(mine);
    expect(ls.length).toBe(0);
  });

  it('is not written over a row that could not be looked for, but kept until it can be', async () => {
    const store = await IdbStore.open(new IDBFactory());
    const id = (await saverOn(store, 1000).observe({}, sourceFor(done)))!;
    const ls = new FakeStorage();
    vi.spyOn(store, 'getGame').mockRejectedValueOnce(new Error('no'));
    const errors: unknown[] = [];
    expect(await saverOn(store, 9000, errors, ls).observe({}, sourceFor(done))).toBeNull();
    expect(errors).toHaveLength(1);
    expect(isWaiting(id, ls)).toBe(true);
    expect(ls.length).toBe(1);
    await flushStashed(store, ls);
    expect((await store.getGame(id))!.meta.endedAt).toBe(1000);
    expect(ls.length).toBe(0);
  });

  it('that could not be looked for and is not there goes in later, with its first date', async () => {
    const store = await IdbStore.open(new IDBFactory());
    const ls = new FakeStorage();
    const get = vi.spyOn(store, 'getGame').mockRejectedValue(new Error('no'));
    for (const at of [1000, 9000])
      expect(await saverOn(store, at, [], ls).observe({}, sourceFor(done))).toBeNull();
    get.mockRestore();
    expect(await flushStashed(store, ls)).toBe(1);
    expect((await store.listGames()).map((g) => g.meta.endedAt)).toEqual([1000]);
  });

  describe('is safe, so that this device may forget that it ended', () => {
    /** What the page's `save` says, with this store and this `localStorage`. */
    async function safe(store: ReviewStore, ls: Storage, seen = true): Promise<boolean> {
      setStore(store);
      vi.stubGlobal('localStorage', ls);
      FakeSocket.install();
      const room = new SocketRoom(done);
      const link = seen ? deviceOf('p1', room) : new FriendLink(LINK);
      let page: SavedGame;
      const Page = () => {
        page = useSavedGame(GAME_ID, {});
        return null;
      };
      renderToStaticMarkup(createElement(Page));
      return page!.save(link);
    }
    const idb = () => IdbStore.open(new IDBFactory());
    const full = async () => {
      const store = await idb();
      vi.spyOn(store, 'saveGame').mockRejectedValue(new StoreQuotaError('browser'));
      return store;
    };
    const refuses = () => {
      const ls = new FakeStorage();
      vi.spyOn(ls, 'setItem').mockImplementation(() => {
        throw new Error('full');
      });
      return ls;
    };
    afterEach(() => setStore(new MemoryStore()));

    it('in the database, whatever localStorage says', async () => {
      expect(await safe(await idb(), refuses())).toBe(true);
    });
    it('as a copy in localStorage, with the database full or none at all', async () => {
      expect(await safe(await full(), new FakeStorage())).toBe(true);
      expect(await safe(new MemoryStore(), new FakeStorage())).toBe(true);
    });
    it('not if both refuse: then it is here only until the page closes', async () => {
      expect(await safe(await full(), refuses())).toBe(false);
      expect(isWaiting(`f${GAME_ID}`)).toBe(true);
      resetPendingForTests();
      expect(await safe(new MemoryStore(), refuses())).toBe(false);
    });
    it('or there is nothing to save', async () => {
      expect(await safe(await full(), refuses(), false)).toBe(true);
    });
  });

  it('says that it went back, and an AI game’s row is made as it always was', () => {
    const rewound: SessionRecord = {
      ...done.exportRecord(),
      rewinds: [{ from: 9, to: 4, undone: [] }],
    };
    expect(metaFrom(sourceFor(done), rewound, 1).tags).toEqual(['Rewound']);
    const ai: SaveSource = {
      mode: 'ai',
      me: 'p1',
      tier: 'pirate',
      result: { winner: 'p1' } as never,
      record: () => rewound,
      leaderOf: () => 'Kaido',
      turn: () => 3,
    };
    expect(JSON.stringify(metaFrom(ai, rewound, 1))).toBe(
      JSON.stringify({
        result: 'won',
        me: 'p1',
        myLeader: 'Kaido',
        opponentLeader: 'Kaido',
        tier: 'pirate',
        deckName: '',
        turns: 3,
        endedAt: 1,
        tags: ['Rewound'],
        versions: rewound.versions,
      }),
    );
  });
});

describe('a friend game that nobody won', () => {
  it('ended by a player: Unfinished, and it still replays', async () => {
    const store = new MemoryStore();
    const id = await saverOn(store).observe({}, sourceFor(halfway(4), 'p1', 'ended'));
    const { meta, record } = (await store.getGame(id!))!;
    expect(meta).toMatchObject({ result: 'draw', tags: ['Unfinished'] });
    expect(liveness(record, lookup)).toEqual({ live: true, via: 'versions' });
  });

  /** What a device with the new build is told: how it ended, and no position. */
  function afterUpdate(game: GameSession): FriendLink {
    FakeSocket.install();
    const room = new SocketRoom(game);
    room.finish('updated');
    // The server cannot play it, so there are no positions in its record either.
    const link = deviceOf('p1', room, (over) => {
      const { final: _final, ...rest } = over.record;
      return { ...over, record: { ...rest, snapshots: [] } };
    });
    expect(link.session).toBeNull();
    return link;
  }

  it('ended by an update: the row is made of what this device kept, and cannot be replayed', async () => {
    const store = new MemoryStore();
    const game = halfway(4);
    const link = afterUpdate(game);
    const kept = { seat: 'p2', turn: 5, rival: 'Ana', deckName: 'Franky' } as const;
    const id = await saverOn(store).observe({}, friendSource(link, kept)!);
    const { meta, record } = (await store.getGame(id!))!;
    const { start } = game.exportRecord();
    const leader = (p: PlayerId) =>
      'setup' in start ? cardMap().get(start.setup.decks[p].leader)!.name : '';
    expect(meta).toMatchObject({
      me: 'p2',
      turns: 5,
      opponentName: 'Ana',
      deckName: 'Franky',
      myLeader: leader('p2'),
      opponentLeader: leader('p1'),
      result: 'draw',
      tags: ['Unfinished'],
    });
    // It goes through an export as it is.
    expect(sanitizeGame(wire({ id: id!, meta, record }))).toEqual(wire({ id: id!, meta, record }));
    const l = liveness(record, lookup);
    expect(l.live).toBe(false);
    expect(staleCopyOf(l)).toBe(STALE_COPY);
  });

  it('ended by an update and never seen here: there is nothing to make a row of', () => {
    const link = afterUpdate(halfway(4));
    expect(friendSource(link, {})).toBeNull();
    expect(friendSource(link, { rival: 'Ana', deckName: 'Franky' })).toBeNull();
  });
});

describe('the record', () => {
  it('has everything the shuffles need, after an export and an import too', async () => {
    const from = await IdbStore.open(new IDBFactory());
    const id = (await saverOn(from).observe({}, sourceFor(done)))!;
    await from.saveReview(storedReview(id));
    const text = (await exportGame(from, id))!;
    const parsed = await readImportFile(new Blob([text]));
    if (!parsed.ok) throw new Error(parsed.error);
    expect(parsed.skipped).toEqual([]);
    const to = await IdbStore.open(new IDBFactory());
    await to.importAll(parsed.bundle, 'replace');
    const back = (await to.getGame(id))!;
    expect(back).toEqual(wire((await from.getGame(id))!));
    expect(await to.getReview(id)).toEqual(await from.getReview(id));

    const { start } = back.record;
    if (!('setup' in start)) throw new Error('no setup');
    expect(start.setup.entropy).toMatch(/^[0-9a-f]{32}$/);
    const again = GameSession.fromRecord(lookup, back.record);
    expect(again.exportRecord().final).toEqual(done.exportRecord().final);
    for (const seat of ['p1', 'p2'] as const) expect(again.view(seat)).toEqual(done.view(seat));
    expect(verifyReplay(back.record, lookup)).toMatchObject({ ok: true, finalChecked: true });
    // The seed alone gives another game.
    const { entropy: _entropy, ...seedOnly } = start.setup;
    expect(verifyReplay({ ...back.record, start: { setup: seedOnly } }, lookup).ok).toBe(false);
  });

  it.each([
    ['IndexedDB', () => IdbStore.open(new IDBFactory())],
    ['memory', () => Promise.resolve(new MemoryStore())],
  ])('"Keep both", again and again, makes rows that a file can hold (%s)', async (_n, make) => {
    const a = (await make()) as ReviewStore;
    const id = (await saverOn(a).observe({}, sourceFor(done)))!;
    for (let games = 1; games < 4; games++) {
      // Each file has every copy made so far.
      const file = parseExport(JSON.stringify(await a.exportAll('test')));
      if (!file.ok) throw new Error(file.error);
      expect(file.skipped).toEqual([]);
      const before = (await a.listGames()).length;
      expect(await a.importAll(file.bundle, 'keep-both')).toMatchObject({ keptBoth: before });
      expect(await a.listGames()).toHaveLength(2 * before);
    }
    const file = parseExport(JSON.stringify(await a.exportAll('test')));
    if (!file.ok) throw new Error(file.error);
    expect(file.skipped).toEqual([]);
    const b = (await make()) as ReviewStore;
    await b.importAll(file.bundle, 'replace');
    expect(await b.listGames()).toHaveLength(8);
    expect((await b.getGame(id))?.id).toBe(id);
  });

  it('a file with friend games: a friend needs no tier, an AI does, and neither gets the other’s', () => {
    const base = wire(storedGame('g1', 1, done.exportRecord()));
    const { tier: _tier, ...noTier } = base.meta;
    const friend = { ...noTier, mode: 'friend', opponentName: 'Sam' };
    const read = (meta: unknown) => sanitizeGame({ ...base, meta }).meta;
    expect(read(friend)).toEqual(friend);
    expect(read({ ...friend, tier: 'emperor' })).not.toHaveProperty('tier');
    expect(read({ ...base.meta, opponentName: 'Sam' })).toEqual(base.meta);
    expect(read(base.meta)).toEqual(base.meta);
    expect(() => read(noTier)).toThrow('a tier');
    expect(() => read({ ...friend, mode: 'enemy' })).toThrow('a mode');
    expect(() => read({ ...friend, opponentName: 'x'.repeat(500) })).toThrow('a name');
  });

  it('an old file and a new one go in together', () => {
    const old = storedGame('g1', 1, done.exportRecord());
    const parsed = parseExport(
      JSON.stringify({
        schema: 'optcg-sim/export/1',
        games: [old, { ...old, id: 'g2', meta: friend({}) }],
      }),
    );
    expect(parsed).toMatchObject({ ok: true, skipped: [] });
  });
});

// ---------------------------------------------------------------------------------------------
// The pages
// ---------------------------------------------------------------------------------------------

const AT = Date.UTC(2026, 9, 28, 12);
const ai = (over: Partial<GameMeta> = {}): GameMeta => ({
  result: 'lost',
  me: 'p1',
  myLeader: 'Franky',
  opponentLeader: 'Kaido',
  tier: 'rookie',
  deckName: 'Franky',
  turns: 13,
  endedAt: AT,
  tags: [],
  versions: { engine: '0', cards: 'c', scripts: 's' },
  ...over,
});
function friend(over: Partial<GameMeta> = {}): GameMeta {
  const { tier: _tier, ...rest } = ai();
  return { ...rest, mode: 'friend', opponentName: 'Sam', ...over };
}
const row = (id: string, meta: GameMeta): Row => ({
  id,
  meta,
  review: undefined,
  stale: undefined,
});
const unfinished = friend({ result: 'draw', tags: ['Unfinished'] });

describe('History', () => {
  it('says "vs Sam" where an AI game says its tier, in the row and to a screen reader', () => {
    expect(playerWord(friend())).toBe('vs Sam');
    expect(playerWord(ai())).toBe('Rookie');
    expect(resultWords(friend())).toBe('Lost to Kaido');
    expect(rowLabel(row('f', friend()), 'UTC')).toBe(
      'Lost to Kaido, vs Sam, 28 October 2026, 13 turns, not analyzed. Review.',
    );
    expect(rowLabel(row('g', ai()), 'UTC')).toBe(
      'Lost to Kaido, Rookie, 28 October 2026, 13 turns, not analyzed. Review.',
    );
  });

  it('never calls the friend an AI, nor an unfinished game a draw', () => {
    expect(resultWords(ai({ opponentLeader: '' }))).toBe('Lost to the AI');
    expect(resultWords(friend({ opponentLeader: '' }))).toBe('Lost to Sam');
    expect(playerWord(friend({ opponentName: undefined }))).toBe('vs a friend');
    expect(resultWords(unfinished)).toBe('Unfinished against Kaido');
    expect(rowLabel(row('f', unfinished), 'UTC')).toMatch(/^Unfinished against Kaido, vs Sam,/);
    expect(resultWords(friend({ result: 'draw' }))).toBe('Draw with Kaido');
  });

  it('the filters take friend games as they take others, but an unfinished one is no draw', () => {
    const rows = [
      row('won', friend({ result: 'won' })),
      row('drawn', friend({ result: 'draw' })),
      row('open', unfinished),
      row('ai', ai()),
    ];
    const ids = (result: 'all' | 'won' | 'lost' | 'draw') =>
      visibleRows(rows, { ...NO_FILTERS, result }).map((r) => r.id);
    expect(ids('all')).toHaveLength(4);
    expect(ids('won')).toEqual(['won']);
    expect(ids('lost')).toEqual(['ai']);
    expect(ids('draw')).toEqual(['drawn']);
    expect(visibleRows(rows, { ...NO_FILTERS, opponent: 'Kaido' })).toHaveLength(4);
  });
});

describe('what measures play against the AI', () => {
  // As far as a file can go: with a deck and an archetype that the records look for.
  const sealed = sealedDeckId('e1', 1, 'me');
  const all = [
    friend({ result: 'won', myDeck: 'training:franky-base', opponentArchetype: 'OP17-039-rocks' }),
    friend({ result: 'won', myDeck: sealed }),
    unfinished,
  ].map((meta, i) => ({ id: `f${i}`, meta }));
  const mine = [
    ai({ result: 'won', myDeck: 'training:franky-base', opponentArchetype: 'OP17-039-rocks' }),
    ai({ myDeck: sealed }),
  ].map((meta, i) => ({ id: `g${i}`, meta }));
  const input = (games: { id: string; meta: GameMeta }[]) => ({
    games,
    reviews: new Map(),
    progress: emptyProgress(),
    credit: null,
  });

  it('the win rates and the tier table are the same with friend games as without', () => {
    const { excluded: _a, excludedNote: note, ...withThem } = winRates(input([...all, ...mine]));
    const { excluded: _b, excludedNote: _c, ...without } = winRates(input(mine));
    expect(withThem).toEqual(without);
    expect(note).toBe('3 friend games not counted');
    // For the one reason, whatever else is true of it.
    expect(exclusionOf({ id: 'f', meta: friend({ tags: ['Rewound'] }) })).toBe('friend');
  });

  it('so are the lesson of games against Rookie, the Train records and the matchups', () => {
    expect(lessonInfo('L08', input([...all, ...mine]))).toEqual(lessonInfo('L08', input(mine)));
    const deck = 'training:franky-base';
    expect(records([...all, ...mine], deck)).toEqual(records(mine, deck));
    expect(records(all, deck).size).toBe(0);
    expect(matchupRows([...all, ...mine], deck)).toEqual(matchupRows(mine, deck));
  });

  it('and a sealed event’s rounds', () => {
    const event = {
      id: 'e1',
      tier: 'pirate',
      opponents: [{ name: 'A' }],
    } as unknown as SealedEvent;
    expect(recordOf(roundResults(event, [...all, ...mine]))).toBe('0-1');
    expect(roundResults(event, all)[0]!.result).toBeNull();
  });
});

describe('replay, review and drills', () => {
  // Ben's seat: the second, which no game against the AI has.
  const src = sourceFor(done, 'p2');
  const record = src.record();
  const meta = metaFrom(src, record, 1);

  it('the board is this player’s own, at any moment, and what was hidden is shown face down', () => {
    const ctl = new GameController(new Map(cardMap()), record.start, {
      ...restoreConfig(record, meta, cardMap()),
      aiPort: INERT_AI,
      restore: { record, readOnly: true },
    });
    expect(ctl.me).toBe('p2');
    expect(ctl.view()).toEqual(done.view('p2'));
    expect(ctl.logLines().length).toBeGreaterThan(10);
    ctl.dispose();
  });

  it('"Play from here" has an AI to play, though the game had none', () => {
    expect(restoreConfig(record, meta, cardMap()).tier).toBe('pirate');
    expect(restoreConfig(record, { me: 'p1', tier: 'warlord' }, cardMap()).tier).toBe('warlord');
  });

  const cards = new Map(cardIdsOf(record).map((id) => [id, cardMap().get(id)!]));

  let results: ReturnType<typeof reviewRecord>['results'];
  // The whole review of a game takes a while.
  beforeAll(() => {
    ({ results } = reviewRecord(record, [...cards.values()], { seats: ['p2'] }));
  }, 120_000);

  it('the review looks at this player’s turns only, and says nothing of an AI', () => {
    const flags = results.flatMap((r) => r.flags);
    expect(flags.length).toBeGreaterThan(0);
    expect(new Set(flags.map((f) => f.player))).toEqual(new Set(['p2']));
    expect(JSON.stringify(results)).not.toMatch(/\bAI\b/);
  });

  it('a flag of it becomes a drill, as one from any other game does', async () => {
    const store = new MemoryStore();
    const id = (await saverOn(store).observe({}, src))!;
    await store.saveReview({
      ...storedReview(id),
      results: Object.fromEntries(results.map((r) => [r.itemId, r])),
    });
    const { items } = await flagBank(store, {
      loadCards: async () => cards,
      cardIdsOf: (r) => cardIdsOf(r as SessionRecord),
      request: (rec, flag, cs, gameId = '') =>
        new Promise((resolve) => {
          new ReviewJob((m) => {
            if (m.type === 'puzzle') resolve({ item: m.item as never });
          }).handle({ type: 'puzzle', flagId: flag.id, record: rec, cards: cs, flag, gameId });
        }),
      mulliganItem: drillAi.mulliganItemFromFlag as never,
    });
    expect(items.length).toBeGreaterThan(0);
    for (const entry of items) {
      expect(entry.item.source).toMatchObject({ kind: 'flag', gameId: id });
      if (!('scenario' in entry.item)) continue;
      const board = materialise(drillAi, entry, cards, { aiPort: INERT_AI });
      expect(board.ctl.view().actions.length).toBeGreaterThan(0);
      board.ctl.dispose();
    }
  });
});
