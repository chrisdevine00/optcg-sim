/**
 * Review m6b-P2: random decks with the block 2 promos (P-042 to P-076, 31 cards) forced in, for the
 * property tests. Deterministic from the seed. Six Leaders cover every colour the promos print:
 * P-047 Monkey.D.Luffy (Blue), P-076 Sakazuki (Blue/Black), ST11-001 Uta (Green, unscripted: its
 * name is what the Uta Events P-057 to P-060 read), OP06-001 Uta (Purple/Red), EB01-040 Kyros
 * (Black/Yellow) and EB01-021 Hannyabal (Blue/Purple). The promos of the Leader's colours go in
 * first, four copies each (a random 12 when there are more); the rest of the 50 is filled with
 * scripted (or effectless) cards of the Leader's colours: {FILM} cards with the Uta Leaders (for
 * P-058's set-active and P-060's [Uta] cost), {Navy} cards with Sakazuki (for its hand-trash cost),
 * and EB-01 cards with Kyros and Hannyabal.
 */
import { readdirSync, readFileSync } from 'node:fs';
import { SCRIPTED_IDS, type Card } from '@optcg/cards';
import { nextInt, seedRng } from '../../src/index.ts';
import type { NamedDeck } from './decks.ts';

const dir = new URL('../../../cards/data/sets/', import.meta.url);
const ALL: Card[] = readdirSync(dir)
  .filter((f) => f.endsWith('.json'))
  .flatMap((f) => (JSON.parse(readFileSync(new URL(f, dir), 'utf8')) as { cards: Card[] }).cards);
const byId = new Map(ALL.map((c) => [c.id, c]));

const PROMO_IDS = [42, 43, 44, 45, 46, 47, 48, 49, 50, 51, 52, 53, 54, 55, 56, 57, 58, 59, 60]
  .concat([62, 63, 65, 66, 67, 68, 69, 70, 73, 74, 75, 76])
  .map((n) => `P-0${n}`);
export const P2_PROMOS: readonly string[] = PROMO_IDS;
const PROMOS = PROMO_IDS.map((id) => byId.get(id)!).filter((c) => c.category !== 'Leader');

const LEADER_IDS = ['P-047', 'P-076', 'ST11-001', 'OP06-001', 'EB01-040', 'EB01-021'];
const LEADERS = LEADER_IDS.map((id) => byId.get(id)!);

const playable = (c: Card): boolean =>
  c.category !== 'Leader' && (SCRIPTED_IDS.has(c.id) || !c.effectText);
const inColours = (c: Card, l: Card): boolean => c.colors.every((x) => l.colors.includes(x));

/** The filler pool for a Leader (promos excluded). */
const FILL: Record<string, (c: Card) => boolean> = {
  'P-047': (c) => c.id.startsWith('OP06-') || c.id.startsWith('EB01-'),
  'P-076': (c) => c.types.includes('Navy'),
  'ST11-001': (c) => c.types.includes('FILM'),
  'OP06-001': (c) => c.types.includes('FILM') || c.id.startsWith('OP06-'),
  'EB01-040': (c) => c.id.startsWith('EB01-'),
  'EB01-021': (c) => c.id.startsWith('EB01-'),
};

export function p2Deck(rng: number): { deck: NamedDeck; rng: number } {
  let li: number;
  [li, rng] = nextInt(rng, LEADERS.length);
  const leader = LEADERS[li]!;
  const promos = PROMOS.filter((c) => inColours(c, leader));
  // A random 12 of the promos in the Leader's colours, four copies each.
  const pool = [...promos];
  const chosen: Card[] = [];
  while (pool.length > 0 && chosen.length < 12) {
    let i: number;
    [i, rng] = nextInt(rng, pool.length);
    chosen.push(pool.splice(i, 1)[0]!);
  }
  const main: string[] = [];
  for (const c of chosen) main.push(c.id, c.id, c.id, c.id);
  const counts = new Map<string, number>(main.map((id) => [id, 4]));
  const fill = ALL.filter(
    (c) =>
      !c.id.startsWith('P-') &&
      playable(c) &&
      inColours(c, leader) &&
      (c.category === 'Character' || c.category === 'Event') &&
      FILL[leader.id]!(c),
  );
  const cands = fill.length >= 4 ? fill : ALL.filter((c) => playable(c) && inColours(c, leader));
  while (main.length < 50) {
    let i: number;
    [i, rng] = nextInt(rng, cands.length);
    const c = cands[i]!;
    const n = counts.get(c.id) ?? 0;
    if (n >= 4) continue;
    counts.set(c.id, n + 1);
    main.push(c.id);
  }
  return { deck: { name: `P2 ${leader.id}`, leader: leader.id, main }, rng };
}

export function p2DecksFor(seed: number): [NamedDeck, NamedDeck] {
  const a = p2Deck(seedRng(seed ^ 0x0b2c0d42));
  const b = p2Deck(a.rng);
  return [a.deck, b.deck];
}
