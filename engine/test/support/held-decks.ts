/**
 * Review m6b-held: random decks for the four held Leaders and OP13-079 Imu, for the property test
 * with these Leaders forced on both seats (engine/test/property/held-games.test.ts). Deterministic
 * from the seed. The pool of a Leader is every scripted non-Leader card of every set whose colours
 * are all the Leader's (Imu: no Event of cost 2 or more, its deck rule). Each Leader carries held
 * cards (or the cards its rule is about) four times:
 * - OP09-081 Teach: OP14-094 and EB04-048 ([On Play] cards, negated by the Leader);
 * - OP13-003 Roger: EB03-034, EB05-031 (DON!! −1 and DON!! adds, so the DON!! Phase give meets a
 *   short DON!! deck), OP10-010, ST15-005;
 * - OP12-020 Zoro: OP11-031;
 * - OP15-022 Brook: OP13-084 and OP14-094 (Brook's [Activate: Main] mills 4 a turn: the delayed
 *   deck-out happens in many games);
 * - OP13-079 Imu: OP05-097 and OP13-099 ({Mary Geoise} Stages, the start-of-game play) and OP13-084.
 */
import { readdirSync, readFileSync } from 'node:fs';
import { SCRIPTED_IDS, type Card } from '@optcg/cards';
import { nextInt, seedRng } from '../../src/index.ts';
import type { NamedDeck } from './decks.ts';

const DIR = new URL('../../../cards/data/sets/', import.meta.url);
const ALL: Card[] = readdirSync(DIR)
  .filter((f) => f.endsWith('.json'))
  .flatMap((f) => (JSON.parse(readFileSync(new URL(f, DIR), 'utf8')) as { cards: Card[] }).cards);
const BY_ID = new Map(ALL.map((c) => [c.id, c]));

export const LEADER_IDS = ['OP09-081', 'OP13-003', 'OP12-020', 'OP15-022', 'OP13-079'] as const;
const FORCED: Record<string, string[]> = {
  'OP09-081': ['OP14-094', 'EB04-048'],
  'OP13-003': ['EB03-034', 'EB05-031', 'OP10-010', 'ST15-005'],
  'OP12-020': ['OP11-031'],
  'OP15-022': ['OP13-084', 'OP14-094'],
  'OP13-079': ['OP05-097', 'OP13-099', 'OP13-084'],
};

function pool(leader: Card): Card[] {
  const seen = new Set<string>();
  return ALL.filter((c) => {
    if (c.category === 'Leader' || !SCRIPTED_IDS.has(c.id) || seen.has(c.id)) return false;
    if (!c.colors.every((x) => leader.colors.includes(x))) return false;
    if (leader.id === 'OP13-079' && c.category === 'Event' && (c.cost ?? 0) >= 2) return false;
    seen.add(c.id);
    return true;
  });
}

export function heldDeck(rng: number): { deck: NamedDeck; rng: number } {
  let li: number;
  [li, rng] = nextInt(rng, LEADER_IDS.length);
  const leader = BY_ID.get(LEADER_IDS[li]!)!;
  const cands = pool(leader);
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
  return { deck: { name: `held ${leader.id}`, leader: leader.id, main }, rng };
}

export function heldDecksFor(seed: number): [NamedDeck, NamedDeck] {
  const a = heldDeck(seedRng(seed ^ 0x4e1d0016));
  const b = heldDeck(a.rng);
  return [a.deck, b.deck];
}
