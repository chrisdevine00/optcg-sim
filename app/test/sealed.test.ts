/**
 * The sealed event as data (app/src/sealed): packs from a seed, the deck ids a game is started
 * with, a round's result from the saved games, and the deck lookup the Play route uses.
 */
import { readdirSync, readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import type { Card } from '@optcg/cards';
import { deckIssues } from '@optcg/engine';
import { beforeEach, describe, expect, it } from 'vitest';
import { buildSealedDeck } from '../../ai/src/sealed/build.ts';
import { deckById, deckFormat, sealedPoolOf } from '../src/play/setup/decks.ts';
import {
  countCards,
  newEvent,
  nextRound,
  packsFor,
  parseSealedDeckId,
  poolOf,
  recordOf,
  roundHref,
  roundResults,
  ROUNDS,
  sealedDeckId,
  SEALED_LEADER,
  sideOf,
} from '../src/sealed/model.ts';
import {
  deleteSealedEvent,
  MAX_EVENTS,
  saveSealedEvent,
  SEALED_KEY,
  sealedEvent,
  sealedEvents,
} from '../src/sealed/store.ts';
import type { GameMeta } from '../src/store/types.ts';

const dir = fileURLToPath(new URL('../../cards/data/sets/', import.meta.url));
const cards = new Map<string, Card>();
for (const f of readdirSync(dir))
  for (const c of (JSON.parse(readFileSync(dir + f, 'utf8')) as { cards: Card[] }).cards)
    cards.set(c.id, c);
const lookup = (id: string) => cards.get(id);
const build = (pool: readonly string[]) => buildSealedDeck(pool, cards).main;
const event = (id = 'e1', seed = 123) =>
  newEvent({ id, seed, tier: 'pirate', createdAt: '2026-12-04T10:00:00.000Z', build });

// The store is this browser's localStorage: a small stand-in for the tests.
beforeEach(() => {
  const data = new Map<string, string>();
  (globalThis as { window?: unknown }).window = {
    localStorage: {
      getItem: (k: string) => data.get(k) ?? null,
      setItem: (k: string, v: string) => void data.set(k, v),
      removeItem: (k: string) => void data.delete(k),
    },
    addEventListener: () => undefined,
    removeEventListener: () => undefined,
  };
  for (const e of [...sealedEvents()]) deleteSealedEvent(e.id);
});

describe('a new sealed event', () => {
  it('is six packs of twelve from its seed, and three opponents with legal 40-card decks', () => {
    const e = event();
    expect(e.packs).toHaveLength(6);
    expect(poolOf(e)).toHaveLength(72);
    expect(e.packs).toEqual(packsFor(123));
    expect(packsFor(124)).not.toEqual(e.packs);
    expect(e.opponents).toHaveLength(ROUNDS);
    for (const o of e.opponents) {
      expect(o.deck).toHaveLength(40);
      expect(deckIssues({ leader: SEALED_LEADER, main: o.deck }, lookup, 'sealed')).toEqual([]);
    }
    // Each opponent opened packs of its own: not the player's, and not each other's.
    expect(new Set(e.opponents.map((o) => o.deck.join())).size).toBe(ROUNDS);
    expect(e.deck).toEqual([]);
    expect(e.opened).toBe(0);
    expect(e.started).toBe(false);
  });

  it('the sideboard is the pool without the deck, copy by copy', () => {
    const pool = ['A', 'A', 'B', 'C'];
    expect(sideOf(pool, ['A', 'C'])).toEqual(['A', 'B']);
    expect(sideOf(pool, [])).toEqual(pool);
    expect(countCards(['A', 'A', 'B'])).toEqual([
      { id: 'A', count: 2 },
      { id: 'B', count: 1 },
    ]);
  });
});

describe('the decks of a round', () => {
  it('have ids a game address can carry, and the Play route finds them', () => {
    const e = { ...event(), deck: build(poolOf(event())) };
    saveSealedEvent(e);
    const mine = sealedDeckId(e.id, 2, 'me');
    expect(mine).toBe('sealed:e1:r2:me');
    expect(parseSealedDeckId(mine)).toEqual({ eventId: 'e1', round: 2, seat: 'me' });
    expect(parseSealedDeckId('sealed:e1:r2')).toBeNull();
    expect(roundHref(e, 2)).toBe(
      '/play?p1=sealed%3Ae1%3Ar2%3Ame&p2=sealed%3Ae1%3Ar2%3Aopp&opp=pirate&start=1',
    );
    const d = deckById(mine)!;
    expect(d.leader).toBe(SEALED_LEADER);
    expect(d.spec.main).toEqual(e.deck);
    expect(deckFormat(mine)).toBe('sealed');
    expect(sealedPoolOf(mine)).toEqual(poolOf(e));
    const theirs = deckById(sealedDeckId(e.id, 2, 'opp'))!;
    expect(theirs.name).toBe(e.opponents[1]!.name);
    expect(theirs.spec.main).toEqual(e.opponents[1]!.deck);
    // The player's deck is checked against the pool; a round past the last has no deck.
    expect(deckIssues(d.spec, lookup, 'sealed', undefined, sealedPoolOf(mine))).toEqual([]);
    expect(deckById(sealedDeckId(e.id, ROUNDS + 1, 'me'))).toBeUndefined();
    expect(deckById('sealed:nope:r1:me')).toBeUndefined();
  });

  it('a deck changed between rounds is the deck the next round uses', () => {
    const e = { ...event(), deck: build(poolOf(event())) };
    saveSealedEvent(e);
    const swapped = [
      ...e.deck.slice(1),
      sideOf(poolOf(e), e.deck).find((id) => cards.get(id)!.category !== 'Leader')!,
    ];
    saveSealedEvent({ ...e, deck: swapped });
    expect(deckById(sealedDeckId(e.id, 2, 'me'))!.spec.main).toEqual(swapped);
  });
});

describe('a round’s result comes from the saved games', () => {
  const game = (
    id: string,
    myDeck: string,
    result: GameMeta['result'],
    endedAt: number,
    tags: string[] = [],
  ) => ({
    id,
    meta: {
      result,
      me: 'p1',
      myLeader: 'Monkey.D.Luffy',
      opponentLeader: 'Monkey.D.Luffy',
      tier: 'pirate',
      deckName: 'Your sealed deck · round 1',
      myDeck,
      turns: 9,
      endedAt,
      tags,
      versions: { engine: '', cards: '', scripts: '' },
    } as GameMeta,
  });

  it('the first finished game with that round’s deck; rewound games and other events do not count', () => {
    const e = event();
    const r1 = sealedDeckId(e.id, 1, 'me');
    const r2 = sealedDeckId(e.id, 2, 'me');
    const games = [
      game('g3', r1, 'lost', 30), // a later replay of round 1: the first result stands
      game('g1', r1, 'won', 10),
      game('g0', r1, 'lost', 5, ['rewound']),
      game('gx', sealedDeckId('other', 1, 'me'), 'lost', 1),
      game('g2', r2, 'lost', 20),
    ];
    const rs = roundResults(e, games);
    expect(rs.map((r) => [r.round, r.result, r.gameId])).toEqual([
      [1, 'won', 'g1'],
      [2, 'lost', 'g2'],
      [3, null, null],
    ]);
    expect(nextRound(rs)).toBe(3);
    expect(recordOf(rs)).toBe('1-1');
    expect(
      recordOf(roundResults(e, [...games, game('g4', sealedDeckId(e.id, 3, 'me'), 'draw', 40)])),
    ).toBe('1-1-1');
    expect(nextRound(roundResults(e, []))).toBe(1);
  });
});

describe('the store', () => {
  it('keeps the newest events first, updates one in place, and drops what it cannot read', () => {
    saveSealedEvent(event('a', 1));
    saveSealedEvent(event('b', 2));
    expect(sealedEvents().map((e) => e.id)).toEqual(['b', 'a']);
    saveSealedEvent({ ...sealedEvent('a')!, opened: 3 });
    expect(sealedEvents().map((e) => [e.id, e.opened])).toEqual([
      ['b', 0],
      ['a', 3],
    ]);
    deleteSealedEvent('b');
    expect(sealedEvents().map((e) => e.id)).toEqual(['a']);
    for (let i = 0; i < MAX_EVENTS + 3; i++) saveSealedEvent(event(`n${i}`, i));
    expect(sealedEvents()).toHaveLength(MAX_EVENTS);
    expect(SEALED_KEY).toBe('optcg.sealed.v1');
  });
});
