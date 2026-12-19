/**
 * Helpers for the independent (blind) tests of ST12-xxx and ST14-xxx, group 2 of the ST-10 to ST-14 batch.
 * Public API, frozen fixtures and the earlier independent helpers only. Scenery stats are noted next
 * to each constant. Nothing here answers an effect decision for a test: every answer is explicit.
 */
import { queries, type InstanceId, type PlayerId } from '@optcg/engine';
import type { TestGame } from '../../fixtures/index.ts';
import { act, decision } from '../helpers.ts';
import { choices, kind } from './kit.ts';

export * from './helpers-st37-38.ts';
import { pos, type Side } from './helpers-st37-38.ts';

/** Leaders (scenery). */
export const LDR = {
  /** ST06-001 Sakazuki: Black, 5000, 5 Life, {Navy}. */
  black: 'ST06-001',
  /** ST02-001 Eustass"Captain"Kid: Green, 5000, 5 Life. */
  green: 'ST02-001',
  /** ST03-001 Crocodile: Blue, 5000, 5 Life. */
  blue: 'ST03-001',
  /** ST01-001 Monkey.D.Luffy: Red, 5000, 5 Life, {Straw Hat Crew}. */
  red: 'ST01-001',
  /** ST12-001 Roronoa Zoro & Sanji: Blue/Green, 5000, 4 Life (card under test). */
  zs: 'ST12-001',
  /** ST14-001 Monkey.D.Luffy: Black, 5000, 5 Life (card under test). */
  luffyB: 'ST14-001',
} as const;

/** Vanilla cost/power scenery, any colour unless noted. Format: cost-power. */
export const S = {
  /** P-015 Sunny-Kun: Red, cost 1, 3000, Counter +1000, {FILM}/{Straw Hat Crew}. */
  c1: 'P-015',
  /** OP01-012 Sai: Red, cost 2, 4000, Counter +1000. */
  c2: 'OP01-012',
  /** OP01-023 Marco: Red, cost 3, 5000. */
  c3: 'OP01-023',
  /** OP01-018 Hajrudin: Red, cost 4, 6000. */
  c4: 'OP01-018',
  /** OP02-006 Kingdew: Red, cost 5, 7000. */
  c5: 'OP02-006',
  /** OP02-007 Thatch: Red, cost 6, 8000. */
  c6: 'OP02-007',
  /** OP02-020 LittleOars Jr.: Red, cost 7, 9000. */
  c7: 'OP02-020',
  /** OP12-005 Shiki: Red, cost 8, 10000. */
  c8: 'OP12-005',
  /** P-041 Monkey.D.Luffy: Purple, cost 10, 12000. */
  c10: 'P-041',
  /** OP02-060 Mohji: Blue, cost 1, 3000. */
  mohji: 'OP02-060',
  /** ST05-007 Gordon: Purple, cost 1, 3000. */
  gordon: 'ST05-007',
} as const;

/** Black {Straw Hat Crew} vanilla Characters (and one black non-Straw-Hat for contrast). */
export const SH = {
  /** ST08-011 Monkey.D.Luffy: Black, cost 3, 5000, {Straw Hat Crew}. */
  c3: 'ST08-011',
  /** ST14-010 Brook: Black, cost 5, 7000, {Straw Hat Crew}, no effect. */
  c5: 'ST14-010',
  /** ST14-013 Roronoa Zoro: Black, cost 6, 8000, {Straw Hat Crew}, no effect. */
  c6: 'ST14-013',
  /** OP18-090 Brook: Black, cost 7, 9000, {Straw Hat Crew}, no effect. */
  c7: 'OP18-090',
  /** OP16-086 Sanji: Black, cost 8, 9000, {Straw Hat Crew}/{Land of Wano}, no effect. */
  c8: 'OP16-086',
  /** OP12-082 Issho: Black, cost 8, 10000, {Navy}/{Dressrosa}, NOT Straw Hat Crew. */
  navy8: 'OP12-082',
  /** ST06-009 Fullbody: Black, cost 2, 4000, {Navy}, not Straw Hat Crew. */
  navy2: 'ST06-009',
  /** OP05-083 Sterry: Black, cost 2, 4000, {Goa Kingdom}. */
  c2: 'OP05-083',
} as const;

/** Instance ids of a player's Characters in field order. */
export const charIds = (g: TestGame, who: PlayerId): InstanceId[] =>
  g.zone(who, 'characters').map((c) => c.instance);

/** The card's current cost (with every continuous effect), from the public query. */
export const costOf = (g: TestGame, id: InstanceId): number | null =>
  queries.card(g.state, id).cost;

export const isRested = (g: TestGame, id: InstanceId): boolean => queries.card(g.state, id).rested;

/** Debug: the pending decision. */
export const peek = (g: TestGame): string =>
  JSON.stringify({ d: decision(g), legal: g.legal().slice(0, 14) });

/** Say yes to the pending `optional`. */
export function yes(g: TestGame): void {
  if (kind(g) !== 'optional') throw new Error(`Expected optional, got ${peek(g)}`);
  act(g, { type: 'optional', accept: true });
}
export function no(g: TestGame): void {
  if (kind(g) !== 'optional') throw new Error(`Expected optional, got ${peek(g)}`);
  act(g, { type: 'optional', accept: false });
}

/** Pick one card for the pending `choose` (no auto `done`). */
export function pick(g: TestGame, id: InstanceId): void {
  if (!choices(g).includes(id)) throw new Error(`Not offered: ${id}; ${peek(g)}`);
  act(g, { type: 'pick', choice: id });
}

/** True when the deciding player is back in the Main Phase (nothing is pending). */
export const idle = (g: TestGame, who: PlayerId = 'p1'): boolean => {
  const d = decision(g);
  return d?.kind === 'main' && d.player === who;
};

type Place = string | { card: string; don?: number };
const donIn = (xs: (Place | undefined)[]): number =>
  xs.reduce<number>((n, x) => n + (typeof x === 'object' && x?.don ? x.don : 0), 0);

/**
 * Like `pos`, but the cost area defaults to the 10 DON!! minus the DON!! given to the Leader and
 * Characters (all active). `who` is the active player (p2 means turn 4).
 */
export function mk(p1: Side = {}, p2: Side = {}, who: PlayerId = 'p1'): TestGame {
  const fix = (s: Side): Side =>
    s.costArea
      ? s
      : {
          ...s,
          costArea: {
            active: 10 - donIn([s.leader as Place, ...((s.characters as Place[]) ?? [])]),
            rested: 0,
          },
        };
  return pos(fix(p1), fix(p2), who);
}

/** Slash / Muggy Kingdom / other vanilla scenery for the ST12 tests. */
export const SL = {
  /** ST06-003 Jango: Black, cost 1, 3000, {Navy}, "Slash" attribute. */
  slash1: 'ST06-003',
  /** OP01-053 Wire: Green, cost 2, 4000, {Kid Pirates}, "Slash" attribute. */
  slash2: 'OP01-053',
  /** OP12-035 Morgan: Green, cost 3, 5000, "Slash" attribute. */
  slash3: 'OP12-035',
  /** OP02-043 Roronoa Zoro: Green, cost 4, 6000, "Slash" attribute. */
  slash4: 'OP02-043',
  /** EB05-015 Tashigi: Green, cost 5, 7000, "Slash" attribute. */
  slash5: 'EB05-015',
  /** ST12-004 Humandrill: Green, cost 3, 5000, {Animal}/{Muggy Kingdom}, "Wisdom" attribute, no effect. */
  muggy3: 'ST12-004',
  /** ST12-005 Perona: Green, cost 4, 6000, {Muggy Kingdom}, "Special" attribute, no effect. */
  muggy4: 'ST12-005',
  /** ST08-011 Monkey.D.Luffy: Black, cost 3, 5000, "Strike" attribute, not Muggy Kingdom. */
  strike3: 'ST08-011',
} as const;

/** The legal `pick` choices of the pending decision that are cards, as card ids, sorted. */
import { queries as q } from '@optcg/engine';
export const offeredCards = (g: TestGame): string[] =>
  choices(g)
    .map((i) => q.card(g.state, i).card)
    .sort();

/** Pick the named mode of a "choose one" whose label matches `re`. */
export function mode(g: TestGame, re: RegExp): void {
  const d = decision(g);
  const o = d?.options?.find((x) => re.test(x.label));
  if (!o) throw new Error(`No option matching ${re}: ${peek(g)}`);
  act(g, { type: 'pick', choice: { option: o.id } });
}

/** p2 (active) attacks p1's Leader with `attacker`; p1 passes block and counter; Life [Trigger] pending if any. */
export function hitLeader(g: TestGame, attacker: InstanceId): void {
  act(g, { type: 'attack', attacker, target: g.leader('p1') });
  if (kind(g) === 'block') act(g, { type: 'block', blocker: null });
  if (kind(g) === 'counter') act(g, { type: 'endCounter' });
}

/**
 * When an "up to" effect has no legal target the engine may either skip it or ask an empty `choose`
 * whose only answer is `done`. Either is fine for the rules: close such an empty choose, and only that.
 */
export function closeEmpty(g: TestGame): void {
  const d = decision(g);
  if (
    d?.kind === 'choose' &&
    choices(g).length === 0 &&
    !d.options?.length &&
    g.legal().some((a) => a.type === 'done')
  ) {
    act(g, { type: 'done' });
  }
}
export { don } from '../helpers.ts';

/** Answer an `order` decision by choosing `instance` to go next (first) from the top of the deck. */
export function orderNext(g: TestGame, instance: InstanceId): void {
  act(g, { type: 'order', first: instance });
}

/** Deck instance ids, top first. */
export const deckIds = (g: TestGame, who: PlayerId = 'p1'): InstanceId[] =>
  g.zone(who, 'deck').map((c) => c.instance);
