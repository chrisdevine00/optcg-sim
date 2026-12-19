/**
 * Review m6b-ST-10-14: random decks built from ST-10 to ST-14 cards (Leader and main deck), for the
 * property tests with these sets forced in. Deterministic from the seed. The pool of a Leader is
 * every non-Leader card of the five sets whose colours are all the Leader's. Each Leader carries the
 * wave cards (and the DON!!-return watchers) of its colours four times:
 * - ST13-003 Monkey.D.Luffy (G1, face-up Life to the deck bottom): ST13-005 Ivankov and ST13-008
 *   Sabo (G3), ST13-009 Shanks (G4), ST13-012 Makino (a Life-to-hand cost, Q4) and ST13-017 Flame
 *   Dragon King (a Life-to-hand [Trigger] cost);
 * - ST13-002 Portgas.D.Ace (G5, G6 on the Leader): ST13-004 Newgate and ST13-016 Yamato (G2),
 *   ST13-009 Shanks (G4, the Leader's face-up cards) and ST13-005 Ivankov (G3);
 * - ST13-001 Sabo (face-up Life by a cost): ST13-008 (G3), ST13-012 and ST13-007 Sabo;
 * - ST10-001 / ST10-003 (DON!! -N): ST10-007 Killer, ST10-011 Heat, ST10-014 Wire;
 * - ST12-001: ST12-016 Lion Strike (the Leader target, M6b-Q48), ST12-010 Ivankov.
 * - ST14-001: ST14-009 Franky, ST14-012 Luffy.
 * ST11-001 Uta has only 12 cards in its colour (48 at 4 copies), so its decks are topped up with
 * `FILLER`, OP02-033 Jinbe (a green {FILM} vanilla), the one card from outside the five sets.
 */
import { readFileSync } from 'node:fs';
import type { Card } from '@optcg/cards';
import { nextInt, seedRng } from '../../src/index.ts';
import type { NamedDeck } from './decks.ts';

const SETS = ['ST-10', 'ST-11', 'ST-12', 'ST-13', 'ST-14'];
const ALL = SETS.flatMap(
  (s) =>
    (
      JSON.parse(
        readFileSync(new URL(`../../../cards/data/sets/${s}.json`, import.meta.url), 'utf8'),
      ) as { cards: Card[] }
    ).cards,
);
const LEADERS = ALL.filter((c) => c.category === 'Leader');
const OTHERS = ALL.filter((c) => c.category !== 'Leader');
/** A green {FILM} vanilla for pools too small to make 50 cards at 4 copies. */
export const FILLER = 'OP02-033';
const FORCED: Record<string, string[]> = {
  'ST13-003': ['ST13-005', 'ST13-008', 'ST13-009', 'ST13-012', 'ST13-017'],
  'ST13-002': ['ST13-004', 'ST13-016', 'ST13-009', 'ST13-005'],
  'ST13-001': ['ST13-008', 'ST13-012', 'ST13-007'],
  'ST10-001': ['ST10-007', 'ST10-011', 'ST10-014'],
  'ST10-003': ['ST10-007', 'ST10-011', 'ST10-014'],
  'ST12-001': ['ST12-016', 'ST12-010'],
  'ST14-001': ['ST14-009', 'ST14-012'],
};

export function st1014Deck(rng: number): { deck: NamedDeck; rng: number } {
  let li: number;
  [li, rng] = nextInt(rng, LEADERS.length);
  const leader = LEADERS[li]!;
  const cands = OTHERS.filter((c) => c.colors.every((x) => leader.colors.includes(x)));
  const main: string[] = [];
  for (const id of FORCED[leader.id] ?? []) main.push(id, id, id, id);
  const counts = new Map<string, number>(main.map((id) => [id, 4]));
  while (main.length < 50 && cands.length * 4 < 50 && main.length < cands.length * 4) {
    for (const c of cands) for (let k = counts.get(c.id) ?? 0; k < 4; k++) main.push(c.id);
    for (const c of cands) counts.set(c.id, 4);
  }
  while (main.length < 50 && cands.length * 4 < 50) main.push(FILLER);
  while (main.length < 50) {
    let i: number;
    [i, rng] = nextInt(rng, cands.length);
    const c = cands[i]!;
    const n = counts.get(c.id) ?? 0;
    if (n >= 4) continue;
    counts.set(c.id, n + 1);
    main.push(c.id);
  }
  return { deck: { name: `ST-10-14 ${leader.id}`, leader: leader.id, main }, rng };
}

export function st1014DecksFor(seed: number): [NamedDeck, NamedDeck] {
  const a = st1014Deck(seedRng(seed ^ 0x5710c0de));
  const b = st1014Deck(a.rng);
  return [a.deck, b.deck];
}

/** One deck per Leader of the five sets (for the meta-list swaps of the temporary wrappers). */
export function st1014EveryLeader(seed = 1): NamedDeck[] {
  const out: NamedDeck[] = [];
  let rng = seedRng(seed);
  for (let k = 0; out.length < LEADERS.length && k < 2000; k++) {
    const r = st1014Deck(rng);
    rng = r.rng;
    if (!out.some((d) => d.leader === r.deck.leader)) out.push(r.deck);
  }
  return out;
}
