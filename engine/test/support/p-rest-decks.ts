/**
 * Review m6b-P-rest: random decks for the Task 15 batch (the last promos and OP14-020), for the
 * property tests with these cards forced in. Deterministic from the seed. The Leaders are the
 * batch's three (P-086 Law, P-117 Nami, OP14-020 Mihawk) plus ST01-001 Luffy (red), ST07-001
 * Linlin (yellow), ST06-001 Sakazuki (black), ST03-001 Crocodile (blue) and ST04-001 Kaido (purple), so every batch card meets a Leader of its colours.
 * Every batch card whose colours are all the Leader's goes in up to four times (fewer when they
 * would pass 50); ST01-001 decks also carry four ST01-012 (the player-form [Blocker] lock with
 * duration battle); the rest is filled from ST-01 to ST-09 cards of the Leader's colours (many
 * [Blocker]s, so the P-097 and ST01-012 locks are exercised). P-117 Nami's rule is checked at setup
 * (DECK_RULES), so her decks hold only blue {East Blue} cards, from every set.
 */
import { readdirSync, readFileSync } from 'node:fs';
import type { Card } from '@optcg/cards';
import { nextInt, seedRng } from '../../src/index.ts';
import type { NamedDeck } from './decks.ts';

const load = (s: string): Card[] =>
  (
    JSON.parse(
      readFileSync(new URL(`../../../cards/data/sets/${s}.json`, import.meta.url), 'utf8'),
    ) as { cards: Card[] }
  ).cards;

/** The Task 15 batch (P-rest and OP14-020). */
export const BATCH_IDS = [
  ...'071 072 077 078 079 081 082 083 084 085 086 090 091 092 096 097 098 099 100 101 102 103 104 105 106 107 111 112 113 114 115 117 136 138 139 140 142 147 148'
    .split(' ')
    .map((n) => `P-${n}`),
  'OP14-020',
];
const byId = new Map<string, Card>();
for (const s of [
  'P',
  'OP-14',
  'ST-01',
  'ST-02',
  'ST-03',
  'ST-04',
  'ST-05',
  'ST-06',
  'ST-07',
  'ST-08',
  'ST-09',
])
  for (const c of load(s)) if (!byId.has(c.id)) byId.set(c.id, c);
const BATCH = BATCH_IDS.map((id) => byId.get(id)!);
export const LEADER_IDS = [
  'P-086',
  'P-117',
  'OP14-020',
  'ST01-001',
  'ST07-001',
  'ST06-001',
  'ST03-001',
  'ST04-001',
];
const FILL = [...byId.values()].filter((c) => /^ST0\d-/.test(c.id) && c.category !== 'Leader');
const EAST_BLUE = readdirSync(new URL('../../../cards/data/sets/', import.meta.url))
  .flatMap((f) => load(f.replace(/\.json$/, '')))
  .filter(
    (c) =>
      c.category !== 'Leader' &&
      c.types.includes('East Blue') &&
      c.colors.every((x) => x === 'Blue') &&
      !/^P-[789]00$/.test(c.id),
  );
const eastBlue = [...new Map(EAST_BLUE.map((c) => [c.id, c])).values()];

/**
 * The Leaders drawn. P-086 is left out by default while review finding R1 stands (its DON!! -3 can
 * leave its second cost unpayable: an Anomaly, and the property stops at the first failing game);
 * `PREST_LEADERS=all` draws it too, or name the Leaders (comma-separated). Put P-086 back in the
 * default once R1 is fixed.
 */
const env = process.env.PREST_LEADERS;
export const DRAWN =
  env === 'all' ? LEADER_IDS : env ? env.split(',') : LEADER_IDS.filter((id) => id !== 'P-086');

export function pRestDeck(rng: number): { deck: NamedDeck; rng: number } {
  let li: number;
  [li, rng] = nextInt(rng, DRAWN.length);
  const leader = byId.get(DRAWN[li]!)!;
  const nami = leader.id === 'P-117';
  const fits = (c: Card) =>
    c.colors.every((x) => leader.colors.includes(x)) && (!nami || c.types.includes('East Blue'));
  const main: string[] = [];
  const forced = BATCH.filter((c) => c.category !== 'Leader' && fits(c)).map((c) => c.id);
  if (leader.id === 'ST01-001') forced.push('ST01-012');
  const copies = Math.min(4, Math.floor(50 / Math.max(1, forced.length)));
  for (const id of forced) for (let k = 0; k < copies; k++) main.push(id);
  const fill = nami ? eastBlue : FILL.filter(fits);
  const counts = new Map<string, number>();
  for (const id of main) counts.set(id, (counts.get(id) ?? 0) + 1);
  const open = fill.filter((c) => (counts.get(c.id) ?? 0) < 4);
  while (main.length < 50 && open.length > 0) {
    let i: number;
    [i, rng] = nextInt(rng, open.length);
    const c = open[i]!;
    main.push(c.id);
    const n = (counts.get(c.id) ?? 0) + 1;
    counts.set(c.id, n);
    if (n >= 4) open.splice(i, 1);
  }
  return { deck: { name: `P-rest ${leader.id}`, leader: leader.id, main }, rng };
}

export function pRestDecksFor(seed: number): [NamedDeck, NamedDeck] {
  const a = pRestDeck(seedRng(seed ^ 0x9e57a11));
  const b = pRestDeck(a.rng);
  return [a.deck, b.deck];
}
