/**
 * Review m6b-OP-04: random decks built from OP-04 cards (Leader and main deck), for the property
 * tests with OP-04 forced in. Deterministic from the seed. The four wave cards come up often: Queen
 * (OP04-040) decks carry 4 OP04-047 Ice Oni, 4 OP04-048 Sasaki and 4 OP04-055 Plague Rounds;
 * Crocodile (OP04-058) decks 4 OP04-069 Mr.2 and 4 OP04-064; Rebecca (OP04-039) decks 4 OP04-086
 * Chinjao and 4 OP04-090 Luffy; Doflamingo (OP04-019) decks 4 OP04-119 Rosinante and 4 OP04-024
 * Sugar. Every other card is drawn from the Leader's colours in OP-04.
 */
import { readFileSync } from 'node:fs';
import type { Card } from '@optcg/cards';
import { nextInt, seedRng } from '../../src/index.ts';
import type { NamedDeck } from './decks.ts';

const set = JSON.parse(
  readFileSync(new URL('../../../cards/data/sets/OP-04.json', import.meta.url), 'utf8'),
) as { cards: Card[] };
const LEADERS = set.cards.filter((c) => c.category === 'Leader');
const OTHERS = set.cards.filter((c) => c.category !== 'Leader');
const FORCED: Record<string, string[]> = {
  'OP04-040': ['OP04-047', 'OP04-048', 'OP04-055'],
  'OP04-058': ['OP04-069', 'OP04-064'],
  'OP04-039': ['OP04-086', 'OP04-090'],
  'OP04-019': ['OP04-119', 'OP04-024'],
};

export function op04Deck(rng: number): { deck: NamedDeck; rng: number } {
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
  return { deck: { name: `OP-04 ${leader.id}`, leader: leader.id, main }, rng };
}

export function op04DecksFor(seed: number): [NamedDeck, NamedDeck] {
  const a = op04Deck(seedRng(seed ^ 0x0b04c0de));
  const b = op04Deck(a.rng);
  return [a.deck, b.deck];
}
