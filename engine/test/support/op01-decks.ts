/**
 * Review m6b-OP-01: random decks built from OP-01 cards (Leader and main deck), for the property
 * tests with OP-01 forced in. Deterministic from the seed. The wave cards and the cards the review
 * questioned come up often: Kaido (OP01-061) decks carry 4 each of OP01-063 Arlong (G2, G3),
 * OP01-098 Orochi (G1), OP01-105 Bao Huang (G2), OP01-116 SMILE and OP01-099 Semimaru; King
 * (OP01-091) decks 4 each of OP01-093, OP01-101, OP01-102, OP01-114 and OP01-118 (DON!! −X and
 * DON!! adds); Crocodile (OP01-062) decks 4 each of OP01-079, OP01-083, OP01-084, OP01-085,
 * OP01-087 and OP01-090 (the {Baroque Works} cards); Doflamingo (OP01-060) decks 4 each of OP01-067,
 * OP01-069, OP01-070, OP01-073 and OP01-074 and 8 of OP01-075 Pacifista (any number in a deck);
 * Oden (OP01-031) decks 4 each of OP01-040, OP01-042, OP01-046 and OP01-034; Law (OP01-002) decks 4
 * each of OP01-044, OP01-047, OP01-049, OP01-050 and OP01-051; Zoro (OP01-001) decks 4 each of
 * OP01-013, OP01-024, OP01-026 and OP01-029; Luffy (OP01-003) decks 4 each of OP01-015, OP01-038,
 * OP01-057 and OP01-059. Every other card is drawn from the Leader's colours in OP-01.
 */
import { readFileSync } from 'node:fs';
import type { Card } from '@optcg/cards';
import { nextInt, seedRng } from '../../src/index.ts';
import type { NamedDeck } from './decks.ts';

const set = JSON.parse(
  readFileSync(new URL('../../../cards/data/sets/OP-01.json', import.meta.url), 'utf8'),
) as { cards: Card[] };
const LEADERS = set.cards.filter((c) => c.category === 'Leader');
const OTHERS = set.cards.filter((c) => c.category !== 'Leader');
const FORCED: Record<string, string[]> = {
  'OP01-061': ['OP01-063', 'OP01-098', 'OP01-105', 'OP01-116', 'OP01-099'],
  'OP01-091': ['OP01-093', 'OP01-101', 'OP01-102', 'OP01-114', 'OP01-118'],
  'OP01-062': ['OP01-079', 'OP01-083', 'OP01-084', 'OP01-085', 'OP01-087', 'OP01-090'],
  'OP01-060': ['OP01-067', 'OP01-069', 'OP01-070', 'OP01-073', 'OP01-074', 'OP01-075'],
  'OP01-031': ['OP01-040', 'OP01-042', 'OP01-046', 'OP01-034'],
  'OP01-002': ['OP01-044', 'OP01-047', 'OP01-049', 'OP01-050', 'OP01-051'],
  'OP01-001': ['OP01-013', 'OP01-024', 'OP01-026', 'OP01-029'],
  'OP01-003': ['OP01-015', 'OP01-038', 'OP01-057', 'OP01-059'],
};
/** OP01-075 Pacifista: "you may have any number of this card in your deck" (DECK_RULES). */
const ANY_NUMBER = 'OP01-075';
export const PACIFISTA_COPIES = 8;

export function op01Deck(rng: number): { deck: NamedDeck; rng: number } {
  let li: number;
  [li, rng] = nextInt(rng, LEADERS.length);
  const leader = LEADERS[li]!;
  const cands = OTHERS.filter(
    (c) => c.colors.every((x) => leader.colors.includes(x)) && c.id !== ANY_NUMBER,
  );
  const main: string[] = [];
  const counts = new Map<string, number>();
  for (const id of FORCED[leader.id] ?? []) {
    const n = id === ANY_NUMBER ? PACIFISTA_COPIES : 4;
    for (let i = 0; i < n; i++) main.push(id);
    counts.set(id, n);
  }
  while (main.length < 50) {
    let i: number;
    [i, rng] = nextInt(rng, cands.length);
    const c = cands[i]!;
    const n = counts.get(c.id) ?? 0;
    if (n >= 4) continue;
    counts.set(c.id, n + 1);
    main.push(c.id);
  }
  return { deck: { name: `OP-01 ${leader.id}`, leader: leader.id, main }, rng };
}

export function op01DecksFor(seed: number): [NamedDeck, NamedDeck] {
  const a = op01Deck(seedRng(seed ^ 0x0b01c0de));
  const b = op01Deck(a.rng);
  return [a.deck, b.deck];
}
