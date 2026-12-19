/**
 * Review m6b-OP-07: random decks built from OP-07 cards (Leader and main deck), for the property
 * tests with OP-07 forced in. Deterministic from the seed. Each Leader carries the wave cards of its
 * colour four times, so the OP-07 engine wave comes up: Dragon decks 4 OP07-018 KEEP OUT (G1);
 * Bonney decks 4 OP07-029 Basil Hawkins (G3) and 4 OP07-031 Bartolomeo (G4); Lucci decks 4
 * OP07-090 Morgans (G2, a revealed hand); Vegapunk decks 4 OP07-099 Usopp (G1); Hancock decks 4
 * OP07-041 Gloriosa and 4 OP07-053 Portgas.D.Ace ("in any order"). Every other card is drawn from
 * the Leader's colours in OP-07.
 */
import { readFileSync } from 'node:fs';
import type { Card } from '@optcg/cards';
import { nextInt, seedRng } from '../../src/index.ts';
import type { NamedDeck } from './decks.ts';

const set = JSON.parse(
  readFileSync(new URL('../../../cards/data/sets/OP-07.json', import.meta.url), 'utf8'),
) as { cards: Card[] };
const LEADERS = set.cards.filter((c) => c.category === 'Leader');
const OTHERS = set.cards.filter((c) => c.category !== 'Leader');
const FORCED: Record<string, string[]> = {
  'OP07-001': ['OP07-018'],
  'OP07-019': ['OP07-029', 'OP07-031'],
  'OP07-038': ['OP07-041', 'OP07-053'],
  'OP07-079': ['OP07-090'],
  'OP07-097': ['OP07-099'],
};

export function op07Deck(rng: number): { deck: NamedDeck; rng: number } {
  let li: number;
  [li, rng] = nextInt(rng, LEADERS.length);
  const leader = LEADERS[li]!;
  const cands = OTHERS.filter((c) => c.colors.every((x) => leader.colors.includes(x)));
  const main: string[] = [];
  for (const id of FORCED[leader.id] ?? []) main.push(id, id, id, id);
  const counts = new Map<string, number>(main.map((id) => [id, 4]));
  while (main.length < 50) {
    let i: number;
    [i, rng] = nextInt(rng, cands.length);
    const c = cands[i]!;
    const n = counts.get(c.id) ?? 0;
    if (n >= 4) continue;
    counts.set(c.id, n + 1);
    main.push(c.id);
  }
  return { deck: { name: `OP-07 ${leader.id}`, leader: leader.id, main }, rng };
}

export function op07DecksFor(seed: number): [NamedDeck, NamedDeck] {
  const a = op07Deck(seedRng(seed ^ 0x0b07c0de));
  const b = op07Deck(a.rng);
  return [a.deck, b.deck];
}
