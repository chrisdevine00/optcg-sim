/**
 * Sealed (owner, 2026-12-04): the AI's deck from a sealed pool, its guess about a sealed opponent's
 * hidden cards, and two AIs playing a sealed game to the end.
 */
import { describe, expect, it, vi } from 'vitest';
import { automation, openPacks, PACKS, playsFully, SCRIPTED_IDS } from '@optcg/cards';
import { deckIssues, nextInt, seedRng, SEALED_LEADER } from '@optcg/engine';
import { defaultPlaybook, playbookFor, priorCardIds, priorFor } from '../src/index.ts';
import { buildSealedDeck, buildWords, CURVE, sealedValue } from '../src/sealed/build.ts';
import { cardMap, lookup } from './support.ts';
import { playMatch } from './support/match.ts';

vi.setConfig({ testTimeout: 300_000 });

const cards = cardMap();
const spec = PACKS['OP-18']!;

/** Six packs from the engine's seeded generator, as the app opens them. */
function poolOf(seed: number): string[] {
  let rng = seedRng(seed);
  const draw = (n: number) => {
    let v: number;
    [v, rng] = nextInt(rng, n);
    return v;
  };
  return openPacks(spec, draw).flat();
}

describe('a sealed deck from a pool', () => {
  it.each([1, 2, 3, 4, 5, 6, 7, 8])(
    'pool %i: 40 cards of the pool, legal as a sealed deck',
    (seed) => {
      const pool = poolOf(seed);
      expect(pool).toHaveLength(72);
      const b = buildSealedDeck(pool, cards);
      expect(b.main).toHaveLength(40);
      expect(
        deckIssues({ leader: SEALED_LEADER, main: b.main }, lookup, 'sealed', undefined, pool),
      ).toEqual([]);
      // Deck and bench together are the pool without its Leaders.
      const playable = pool.filter((id) => cards.get(id)!.category !== 'Leader');
      expect([...b.main, ...b.bench].sort()).toEqual([...playable].sort());
      // Nothing the simulator cannot run while a card that plays fully sits on the bench.
      const dead = (id: string) => !playsFully(automation(cards.get(id)!, SCRIPTED_IDS));
      if (b.main.some(dead)) expect(b.bench.every(dead)).toBe(true);
      // The same pool gives the same deck.
      expect(buildSealedDeck(pool, cards).main).toEqual(b.main);
      expect(b.curve.reduce((s, n) => s + n, 0)).toBe(40);
      expect(buildWords(b)).toMatch(/^By cost, 1 or less: \d+ · 2: \d+/);
    },
  );

  it('plays mostly Characters across the curve, with Counters', () => {
    for (const seed of [1, 2, 3, 4, 5, 6, 7, 8]) {
      const b = buildSealedDeck(poolOf(seed), cards);
      expect(b.nonCharacters, `pool ${seed}`).toBeLessThanOrEqual(12);
      expect(b.counters, `pool ${seed}`).toBeGreaterThanOrEqual(15);
      // No cost step is empty below 6, and the top end is small.
      for (let i = 0; i < 5; i++) expect(b.curve[i], `pool ${seed} step ${i}`).toBeGreaterThan(0);
      expect(b.curve[CURVE.length - 1]!, `pool ${seed}`).toBeLessThanOrEqual(8);
    }
  });

  it('values a card by what is printed on it', () => {
    const v = (id: string) => sealedValue(cards.get(id)!);
    expect(v('OP18-021')).toBe(-Infinity); // a Leader is never in the deck
    expect(v('OP18-117')).toBeLessThan(0); // Buster Call: an Event the simulator cannot play yet
    // The same card is worth more with a Counter, and more again as a Blocker.
    const plain = { ...cards.get('OP18-090')!, counter: null, keywords: [] };
    const withCounter = { ...plain, counter: 2000 };
    const blocker = { ...withCounter, keywords: ['Blocker' as const] };
    expect(sealedValue(withCounter)).toBeGreaterThan(sealedValue(plain));
    expect(sealedValue(blocker)).toBeGreaterThan(sealedValue(withCounter));
  });
});

describe('what the AI assumes in a sealed game', () => {
  it('the event Leader has no playbook of its own: the default one, from its own deck', () => {
    const deck = buildSealedDeck(poolOf(1), cards).main;
    expect(playbookFor(SEALED_LEADER, deck, cards)).toEqual(
      defaultPlaybook(SEALED_LEADER, deck, cards),
    );
  });

  it('its opponent’s hidden cards are cards of the sealed set, not of tournament lists', () => {
    const p = priorFor(SEALED_LEADER);
    expect(p.synthetic).toBe(true);
    expect(p.archetypeId).toBe('sealed-OP-18');
    const set = new Set(Object.entries(spec.cards).flatMap(([r, ids]) => (r === 'L' ? [] : ids)));
    expect(new Set(priorCardIds(SEALED_LEADER))).toEqual(set);
    expect(p.lists).toHaveLength(3);
    for (const l of p.lists) {
      expect(l.cards.reduce((s, c) => s + c.count, 0)).toBe(40);
      for (const c of l.cards) expect(set.has(c.id), c.id).toBe(true);
    }
  });
});

describe('two AIs play a sealed game', () => {
  it('Pirate against Pirate, each on its own six packs, ends with a winner', () => {
    const decks = {
      p1: { leader: SEALED_LEADER, main: buildSealedDeck(poolOf(21), cards).main },
      p2: { leader: SEALED_LEADER, main: buildSealedDeck(poolOf(22), cards).main },
    };
    const fallbacks: unknown[] = [];
    const r = playMatch({
      seed: 5,
      decks,
      format: 'sealed',
      tiers: { p1: 'pirate', p2: 'pirate' },
      budgets: 'iterations',
      seats: {
        p1: { onFallback: (e) => fallbacks.push(e) },
        p2: { onFallback: (e) => fallbacks.push(e) },
      },
    });
    expect(r.capped).toBe(false);
    expect(r.result).not.toBeNull();
    expect(fallbacks).toEqual([]);
  });
});
