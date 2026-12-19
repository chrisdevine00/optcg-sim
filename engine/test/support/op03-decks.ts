/**
 * Review m6b-OP-03: random decks built from OP-03 cards (Leader and main deck), for the property
 * tests with OP-03 forced in. Deterministic from the seed. The wave cards come up often: Nami
 * (OP03-040, deck-out wins) decks carry 4 each of OP03-041 Usopp, OP03-043 Gaimon, OP03-047 Zeff
 * and OP03-051 Bell-mère (`damageDealt`); Rob Lucci (OP03-076) decks 4 OP03-078 Issho (blind hand
 * trash), 4 OP03-091 Helmeppo (`setCost`), 4 OP03-083 Corgy (look-at-top trash) and 4 OP03-096;
 * Ace (OP03-001) decks 4 OP03-016, 4 OP03-020 and 4 OP03-013; Iceburg (OP03-058) decks 4 OP03-070
 * Luffy and 4 OP03-075; Kuro (OP03-021) decks 4 OP03-028 Jango and 4 OP03-036. Every other card is
 * drawn from the Leader's colours in OP-03.
 */
import { readFileSync } from 'node:fs';
import type { Card } from '@optcg/cards';
import { nextInt, seedRng } from '../../src/index.ts';
import type { NamedDeck } from './decks.ts';

const set = JSON.parse(
  readFileSync(new URL('../../../cards/data/sets/OP-03.json', import.meta.url), 'utf8'),
) as { cards: Card[] };
const LEADERS = set.cards.filter((c) => c.category === 'Leader');
const OTHERS = set.cards.filter((c) => c.category !== 'Leader');
const FORCED: Record<string, string[]> = {
  'OP03-040': ['OP03-041', 'OP03-043', 'OP03-047', 'OP03-051'],
  'OP03-076': ['OP03-078', 'OP03-091', 'OP03-083', 'OP03-096'],
  'OP03-001': ['OP03-016', 'OP03-020', 'OP03-013'],
  'OP03-058': ['OP03-070', 'OP03-075'],
  'OP03-021': ['OP03-028', 'OP03-036'],
};

export function op03Deck(rng: number): { deck: NamedDeck; rng: number } {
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
  return { deck: { name: `OP-03 ${leader.id}`, leader: leader.id, main }, rng };
}

export function op03DecksFor(seed: number): [NamedDeck, NamedDeck] {
  const a = op03Deck(seedRng(seed ^ 0x0b03c0de));
  const b = op03Deck(a.rng);
  return [a.deck, b.deck];
}
