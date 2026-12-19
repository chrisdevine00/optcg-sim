/**
 * Review m6b-OP-02: random decks built from OP-02 cards (Leader and main deck), for the property
 * tests with OP-02 forced in. Deterministic from the seed. The wave cards come up often: Garp
 * (OP02-002, `donGiven`) decks carry 4 each of OP02-103 Sengoku, OP02-105 Tashigi, OP02-115 Garp
 * and OP02-121 Kuzan (cost readers); Ivankov (OP02-049) decks 4 each of OP02-064 Mr.2 (the
 * `endOfThisBattle` delayed step), OP02-065 Mr.3, OP02-051 and OP02-069; Magellan (OP02-071,
 * `donReturned` owner `any`) decks 4 each of OP02-076, OP02-085, OP02-089 and OP02-090 (DON!! −X
 * and opponent returns); Zephyr (OP02-072) decks 4 each of OP02-078, OP02-079 and OP02-082;
 * Newgate (OP02-001) decks 4 each of OP02-018, OP02-022 and OP02-024 (`typeIncludes`); Smoker
 * (OP02-093) decks 4 each of OP02-096, OP02-112 and OP02-117. Every other card is drawn from the
 * Leader's colours in OP-02.
 */
import { readFileSync } from 'node:fs';
import type { Card } from '@optcg/cards';
import { nextInt, seedRng } from '../../src/index.ts';
import type { NamedDeck } from './decks.ts';

const set = JSON.parse(
  readFileSync(new URL('../../../cards/data/sets/OP-02.json', import.meta.url), 'utf8'),
) as { cards: Card[] };
const LEADERS = set.cards.filter((c) => c.category === 'Leader');
const OTHERS = set.cards.filter((c) => c.category !== 'Leader');
const FORCED: Record<string, string[]> = {
  'OP02-002': ['OP02-103', 'OP02-105', 'OP02-115', 'OP02-121'],
  'OP02-049': ['OP02-064', 'OP02-065', 'OP02-051', 'OP02-069'],
  'OP02-071': ['OP02-076', 'OP02-085', 'OP02-089', 'OP02-090'],
  'OP02-072': ['OP02-078', 'OP02-079', 'OP02-082'],
  'OP02-001': ['OP02-018', 'OP02-022', 'OP02-024'],
  'OP02-093': ['OP02-096', 'OP02-112', 'OP02-117'],
};

export function op02Deck(rng: number): { deck: NamedDeck; rng: number } {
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
  return { deck: { name: `OP-02 ${leader.id}`, leader: leader.id, main }, rng };
}

export function op02DecksFor(seed: number): [NamedDeck, NamedDeck] {
  const a = op02Deck(seedRng(seed ^ 0x0b02c0de));
  const b = op02Deck(a.rng);
  return [a.deck, b.deck];
}
