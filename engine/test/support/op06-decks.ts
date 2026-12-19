/**
 * Review m6b-OP-06: random decks built from OP-06 cards (Leader and main deck), for the property
 * tests with OP-06 forced in. Deterministic from the seed. Each Leader carries the wave cards of its
 * colours four times, so the OP-06 engine wave comes up: Hody Jones decks 4 OP06-026 Koushirou (G3)
 * and 4 OP06-035 Hody Jones ("a total of 2" over Characters and DON!!); Perona decks 4 OP06-026 and
 * 4 OP06-098 Thriller Bark (a cost-1 Stage); Yamato decks 4 each of OP06-102 Kamakiri, -111 Braham,
 * -114 Wyper (G1, a move cost on either player's Stage), -110 Nekomamushi (G4), -117 The Ark Maxim
 * (a cost-1 Stage) and -116 Reject; Reiju decks 4 OP06-043 Aramaki (G1 on Characters), 4 OP06-047
 * Charlotte Pudding (G2, a shuffled-in hand) and 4 OP06-079 Kingdom of GERMA (a cost-1 Stage);
 * Moria decks 4 OP06-098; Uta decks 4 OP06-079. Every other card is drawn from the Leader's colours
 * in OP-06.
 */
import { readFileSync } from 'node:fs';
import type { Card } from '@optcg/cards';
import { nextInt, seedRng } from '../../src/index.ts';
import type { NamedDeck } from './decks.ts';

const set = JSON.parse(
  readFileSync(new URL('../../../cards/data/sets/OP-06.json', import.meta.url), 'utf8'),
) as { cards: Card[] };
const LEADERS = set.cards.filter((c) => c.category === 'Leader');
const OTHERS = set.cards.filter((c) => c.category !== 'Leader');
const FORCED: Record<string, string[]> = {
  'OP06-001': ['OP06-079'],
  'OP06-020': ['OP06-026', 'OP06-035'],
  'OP06-021': ['OP06-026', 'OP06-098'],
  'OP06-022': ['OP06-102', 'OP06-111', 'OP06-114', 'OP06-110', 'OP06-117', 'OP06-116'],
  'OP06-042': ['OP06-043', 'OP06-047', 'OP06-079'],
  'OP06-080': ['OP06-098'],
};

export function op06Deck(rng: number): { deck: NamedDeck; rng: number } {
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
  return { deck: { name: `OP-06 ${leader.id}`, leader: leader.id, main }, rng };
}

export function op06DecksFor(seed: number): [NamedDeck, NamedDeck] {
  const a = op06Deck(seedRng(seed ^ 0x0b06c0de));
  const b = op06Deck(a.rng);
  return [a.deck, b.deck];
}
