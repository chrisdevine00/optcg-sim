/**
 * Review m6b-ST-01-09: random decks built from ST-01 to ST-09 and the block 1 promos P-001 to
 * P-039 (Leader and main deck), for the property tests with these sets forced in. Deterministic
 * from the seed. The pool of a Leader is every non-Leader card of these sets whose colours are all
 * the Leader's. Some Leaders carry the batch cards with new engine paths four times:
 * - ST05-001 Shanks: ST05-010 Zephyr (the wave's `battling` watcher);
 * - ST08-001 Monkey.D.Luffy: ST08-013 Bentham ("If you do" after a K.O.) and ST08-005 Shanks (K.O.
 *   all, the Leader's watcher once per Character);
 * - ST09-001 Yamato: ST09-010 Ace (a K.O. replacement paid from Life).
 * A pool under 50 cards at 4 copies is used in full and then cycled (more than 4 copies of a card:
 * the engine does not check deck construction in these games).
 */
import { readFileSync } from 'node:fs';
import type { Card } from '@optcg/cards';
import { nextInt, seedRng } from '../../src/index.ts';
import type { NamedDeck } from './decks.ts';

const SETS = ['ST-01', 'ST-02', 'ST-03', 'ST-04', 'ST-05', 'ST-06', 'ST-07', 'ST-08', 'ST-09', 'P'];
const ALL = SETS.flatMap((s) =>
  (
    JSON.parse(
      readFileSync(new URL(`../../../cards/data/sets/${s}.json`, import.meta.url), 'utf8'),
    ) as { cards: Card[] }
  ).cards.filter((c) => s !== 'P' || Number(c.id.slice(2)) <= 39),
);
const LEADERS = ALL.filter((c) => c.category === 'Leader');
const OTHERS = ALL.filter((c) => c.category !== 'Leader');
/** Every card id of the batch (and the block 4 reprints in the decks). */
export const BATCH = new Set(ALL.map((c) => c.id));
export const LEADER_IDS = LEADERS.map((c) => c.id);
const FORCED: Record<string, string[]> = {
  'ST05-001': ['ST05-010'],
  'ST08-001': ['ST08-013', 'ST08-005'],
  'ST09-001': ['ST09-010'],
};

export function st0109Deck(rng: number): { deck: NamedDeck; rng: number } {
  let li: number;
  [li, rng] = nextInt(rng, LEADERS.length);
  const leader = LEADERS[li]!;
  const cands = OTHERS.filter((c) => c.colors.every((x) => leader.colors.includes(x)));
  const main: string[] = [];
  for (const id of FORCED[leader.id] ?? []) main.push(id, id, id, id);
  const counts = new Map<string, number>(main.map((id) => [id, 4]));
  if (cands.length * 4 < 50) {
    for (const c of cands) for (let k = counts.get(c.id) ?? 0; k < 4; k++) main.push(c.id);
    while (main.length < 50) main.push(cands[main.length % cands.length]!.id);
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
  return { deck: { name: `ST-01-09 ${leader.id}`, leader: leader.id, main }, rng };
}

export function st0109DecksFor(seed: number): [NamedDeck, NamedDeck] {
  const a = st0109Deck(seedRng(seed ^ 0x57010900));
  const b = st0109Deck(a.rng);
  return [a.deck, b.deck];
}
