/**
 * Review m6b-OP-08: random decks built from OP-08 cards (Leader and main deck), for the property
 * tests with OP-08 forced in. Deterministic from the seed. Blue Marco decks always carry 4
 * OP08-043 Edward.Newgate and 4 OP08-050 Namule, so the G1 attack cost and the "in any order"
 * placement come up; every other card is drawn from the Leader's colours in OP-08.
 */
import { readFileSync } from 'node:fs';
import type { Card } from '@optcg/cards';
import { nextInt, seedRng } from '../../src/index.ts';
import type { NamedDeck } from './decks.ts';

const set = JSON.parse(
  readFileSync(new URL('../../../cards/data/sets/OP-08.json', import.meta.url), 'utf8'),
) as { cards: Card[] };
const LEADERS = set.cards.filter((c) => c.category === 'Leader');
const OTHERS = set.cards.filter((c) => c.category !== 'Leader');
const FORCED: Record<string, string[]> = { 'OP08-002': ['OP08-043', 'OP08-050'] };

export function op08Deck(rng: number): { deck: NamedDeck; rng: number } {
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
    if (n >= 4 && c.id !== 'OP08-072') continue;
    counts.set(c.id, n + 1);
    main.push(c.id);
  }
  return { deck: { name: `OP-08 ${leader.id}`, leader: leader.id, main }, rng };
}

export function op08DecksFor(seed: number): [NamedDeck, NamedDeck] {
  const a = op08Deck(seedRng(seed ^ 0x0b08c0de));
  const b = op08Deck(a.rng);
  return [a.deck, b.deck];
}
