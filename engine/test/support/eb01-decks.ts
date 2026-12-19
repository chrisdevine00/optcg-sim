/**
 * Review m6b-EB-01: random decks built from EB-01 cards, for the property tests with EB-01 forced
 * in. Deterministic from the seed. EB-01 has three Leaders and none of them is {Supernovas} or
 * {Baroque Works}, so three Leaders of other sets are added to reach the Leader conditions of the
 * wave cards: OP13-001 Monkey.D.Luffy (Green/Red {Supernovas}, for EB01-020 Chambres and EB01-012
 * Cavendish), OP01-062 Crocodile (Blue/Purple {Baroque Works}, for EB01-038 Oh Come My Way and the
 * Baroque Works cards) and OP18-021 Franky (Green/Purple {Water Seven}, for EB01-031 Kalifa and
 * EB01-033 Blueno). The main deck is EB-01 cards only. Each Leader carries the wave cards of its
 * colours four times: EB01-047 Laboon (G1) and EB01-052 Viola (G3) with Kyros; EB01-020 Chambres
 * (G2) with Luffy and Franky; EB01-038 Oh Come My Way (G4) with Hannyabal and Crocodile.
 */
import { readFileSync } from 'node:fs';
import type { Card } from '@optcg/cards';
import { nextInt, seedRng } from '../../src/index.ts';
import type { NamedDeck } from './decks.ts';

const read = (code: string): Card[] =>
  (
    JSON.parse(
      readFileSync(new URL(`../../../cards/data/sets/${code}.json`, import.meta.url), 'utf8'),
    ) as { cards: Card[] }
  ).cards;

const set = read('EB-01');
const OUTSIDE = new Set(['OP13-001', 'OP01-062', 'OP18-021']);
const LEADERS = [
  ...set.filter((c) => c.category === 'Leader'),
  ...['OP-13', 'OP-01', 'OP-18'].flatMap((code) =>
    read(code).filter((c) => c.category === 'Leader' && OUTSIDE.has(c.id)),
  ),
];
const OTHERS = set.filter((c) => c.category !== 'Leader');
const FORCED: Record<string, string[]> = {
  // Kouzuki Oden (Green/Red): the K.O. shield and the Land of Wano play.
  'EB01-001': ['EB01-008', 'EB01-013'],
  // Hannyabal (Blue/Purple, Impel Down): the [Counter] redirect without a Baroque Works Leader.
  'EB01-021': ['EB01-038', 'EB01-028', 'EB01-036'],
  // Kyros (Black/Yellow): Laboon's K.O. watcher and Viola's look at the opponent's Life.
  'EB01-040': ['EB01-047', 'EB01-052', 'EB01-057', 'EB01-046'],
  // Monkey.D.Luffy (Supernovas): Chambres's different-colour play.
  'OP13-001': ['EB01-020', 'EB01-012', 'EB01-004'],
  // Crocodile (Baroque Works): the redirect that works, and the other Baroque Works cards.
  'OP01-062': ['EB01-038', 'EB01-027', 'EB01-034', 'EB01-037', 'EB01-061'],
  // Franky (Water Seven, Green/Purple): Chambres without a Supernovas Leader, Kalifa and Blueno.
  'OP18-021': ['EB01-020', 'EB01-031', 'EB01-033'],
};

export function eb01Deck(rng: number): { deck: NamedDeck; rng: number } {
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
  return { deck: { name: `EB-01 ${leader.id}`, leader: leader.id, main }, rng };
}

export function eb01DecksFor(seed: number): [NamedDeck, NamedDeck] {
  const a = eb01Deck(seedRng(seed ^ 0x0eb01c0d));
  const b = eb01Deck(a.rng);
  return [a.deck, b.deck];
}
