/**
 * Helpers for the OP-06 independent tests, group 4 (OP06-088 .. OP06-119). Public API, frozen
 * fixtures and the shared kits only. Scenery stats are noted next to each constant.
 */
import type { CardId, InstanceId, PlayerId, PlayerSpec } from '@optcg/engine';
import type { TestGame } from '../../fixtures/index.ts';
import { act, cardIds, decision } from '../helpers.ts';
import { myTurn, side, theirTurn, kind, choices, cardOf } from './kit.ts';

export * from './m4b/kit-b.ts';

/** Leaders as scenery: each has only an [Activate: Main] (or a passive that never matters here). */
export const LD = {
  /** ST01-001 Monkey.D.Luffy: Red, 5000, 5 Life, Straw Hat Crew. The neutral Leader. */
  neutral: 'ST01-001',
  /** EB01-040 Kyros: Black/Yellow, 5000, 4 Life, type Dressrosa. [Activate: Main] only. */
  dressrosa: 'EB01-040',
  /** OP06-021 Perona: Green/Black, 5000, 4 Life, type Thriller Bark Pirates. [Activate: Main] only. */
  tbp: 'OP06-021',
  /** OP01-031 Kouzuki Oden: Green, 5000, 5 Life, types Land of Wano / Kouzuki Clan. [Activate: Main] only. */
  wano: 'OP01-031',
  /** OP05-098 Enel: Yellow, 5000, 4 Life, type Sky Island, name [Enel]. Only an [Opponent's Turn] effect. */
  enel: 'OP05-098',
} as const;

/** Characters used as scenery. Stats are repeated in the tests that rely on them. */
export const C = {
  /** P-015 Sunny-Kun: Red, cost 1, 3000, +1000, vanilla. */
  c1: 'P-015',
  /** OP01-012 Sai: Red, cost 2, 4000, +1000, vanilla. */
  c2: 'OP01-012',
  /** OP01-023 Marco: Red, cost 3, 5000, +1000, vanilla. */
  c3: 'OP01-023',
  /** OP01-018 Hajrudin: Red, cost 4, 6000, +1000, vanilla. */
  c4: 'OP01-018',
  /** OP02-006 Kingdew: Red, cost 5, 7000, +1000, vanilla. */
  c5: 'OP02-006',
  /** OP02-007 Thatch: Red, cost 6, 8000, +1000, vanilla. */
  c6: 'OP02-007',
  /** OP02-020 LittleOars Jr.: Red, cost 7, 9000, +1000, vanilla. */
  c7: 'OP02-020',
  /** EB02-004 Don Accino: Red, cost 8, 10000, +1000, vanilla. */
  c8: 'EB02-004',
  /** ST05-007 Gordon: Purple, cost 1, 3000, +1000, type FILM, vanilla. Also the deck/hand filler. */
  gordon: 'ST05-007',
  /** OP14-102 Kumacy: Yellow, cost 1, 2000, +2000, type Thriller Bark Pirates; only a [Trigger]. */
  tbp1: 'OP14-102',
  /** OP15-090 Perona-like is avoided; OP06-091 Victoria Cindry: Black, cost 1, 2000, TBP ([On Play] needs a play). */
  cindry: 'OP06-091',
  /** OP06-094 Lola: Black, cost 4, 6000, +1000, type Thriller Bark Pirates, vanilla. */
  lola: 'OP06-094',
  /** OP06-089 Taralan: Black, cost 2, 3000, TBP, [On Play]/[On K.O.] trash 3 from the top of own deck. */
  taralan: 'OP06-089',
  /** OP06-099 Aisa: Yellow, cost 1, 0 power, +2000, type Sky Island ([On Play] needs a play). */
  aisa: 'OP06-099',
  /** ST09-011 Monkey.D.Luffy: Yellow, cost 3, 5000, +1000, types Land of Wano / Straw Hat Crew, vanilla. */
  wano3: 'ST09-011',
  /** ST09-013 Yamato: Yellow, cost 5, 7000, +1000, type Land of Wano, vanilla. */
  wano5: 'ST09-013',
  /** ST09-006 Kouzuki Momonosuke: Yellow, cost 2, 4000, +1000, types Land of Wano / Kouzuki Clan, vanilla. */
  momo2: 'ST09-006',
  /** OP06-105 Genbo: Yellow, cost 3, 5000, +1000, types Sky Island / Shandian Warrior, vanilla. */
  genbo: 'OP06-105',
  /** OP05-110 Holly: Yellow, cost 3, 5000, +1000, types Animal / Sky Island, vanilla. */
  holly: 'OP05-110',
  /** OP02-114 Borsalino: Black, cost 4, 5000, +1000, Navy. [Opponent's Turn] +1000, cannot be K.O.'d by effects; [Blocker]. */
  borsalino: 'OP02-114',
  /** OP10-025 Enel: Green, cost 5, 6000, +1000, ODYSSEY / Sky Island, name [Enel]; only an [On Play]. */
  enelChar: 'OP10-025',
  /** OP01-104 Speed: Purple, cost 2, 3000, "[Trigger] Play this card." (a Life card with a Trigger). */
  speed: 'OP01-104',
  /** OP15-084 Dr. Hogback: Black, cost 1, 2000, TBP, named [Dr. Hogback]; [On Play] needs a play. */
  hogback2: 'OP15-084',
} as const;

/** Events used as scenery. */
export const EV = {
  /** OP06-019 Blue Dragon Seal Water Stream: Red Event, cost 3, [Main] K.O. up to 1 opposing Character with 5000 power or less. */
  koPower5: 'OP06-019',
  /** OP18-115 Ten Finger Pistol: Yellow Event, cost 4, [Main] K.O. up to 1 of your opponent's Characters with a cost of 5 or less. */
  jet: 'OP18-115',
  /** OP04-016 Bad Manners Kick Course: Red Event, cost 0, [Main] / [Counter]-style filler. */
  filler: 'OP04-016',
} as const;

const GIVEN = (x: unknown): number =>
  typeof x === 'object' && x !== null && 'don' in x ? Number((x as { don?: number }).don ?? 0) : 0;

/** The DON!! not given to a card are active in the cost area, unless the spec says otherwise. */
function don10(p: Partial<PlayerSpec>) {
  const given = GIVEN(p.leader) + (p.characters ?? []).reduce((a, c) => a + GIVEN(c), 0);
  return { active: 10 - given, rested: 0 };
}

/** p1's Main Phase. Leaders chosen by id; both sides get 4 Life and a 15-card deck of Gordon / Sunny-Kun. */
export function mine(
  p1: Partial<PlayerSpec> = {},
  p2: Partial<PlayerSpec> = {},
  l1: PlayerSpec['leader'] = LD.neutral,
  l2: PlayerSpec['leader'] = LD.neutral,
): TestGame {
  return myTurn(
    side(l1 as string, C.gordon, { costArea: don10(p1), ...p1 }),
    side(l2 as string, C.c1, { costArea: don10(p2), ...p2 }),
  );
}

/** p2's Main Phase (p1 defends). */
export function theirs(
  p1: Partial<PlayerSpec> = {},
  p2: Partial<PlayerSpec> = {},
  l1: PlayerSpec['leader'] = LD.neutral,
  l2: PlayerSpec['leader'] = LD.neutral,
): TestGame {
  return theirTurn(
    side(l1 as string, C.gordon, { costArea: don10(p1), ...p1 }),
    side(l2 as string, C.c1, { costArea: don10(p2), ...p2 }),
  );
}

export const zone = (g: TestGame, p: PlayerId, z: Parameters<TestGame['zone']>[1]) =>
  cardIds(g, p, z);
export const sorted = (a: (string | null)[]) => [...a].sort();
export const n = (g: TestGame, p: PlayerId, z: Parameters<TestGame['zone']>[1]) =>
  g.zone(p, z).length;
export const inst = (
  g: TestGame,
  p: PlayerId,
  z: Parameters<TestGame['zone']>[1],
  card: CardId,
  nth = 0,
): InstanceId => g.find(p, z, card, nth);
export const power = (g: TestGame, p: PlayerId, card: CardId, nth = 0) =>
  g.power(g.find(p, 'characters', card, nth));

/** Pick the named option whose label contains `text` in the pending choose decision. */
export function pickMode(g: TestGame, text: string): void {
  const d = decision(g);
  const o = d?.options?.find((x) => x.label.toLowerCase().includes(text.toLowerCase()));
  if (!o)
    throw new Error(`No option containing "${text}": ${JSON.stringify(d?.options)} (${d?.prompt})`);
  act(g, { type: 'pick', choice: { option: o.id } });
}

/** Labels of the options the pending decision offers. */
export function optionLabels(g: TestGame): string[] {
  return decision(g)?.options?.map((o) => o.label) ?? [];
}

/** Card ids offered by the pending choose. */
export function offeredIds(g: TestGame): (CardId | null)[] {
  return choices(g)
    .map((i) => cardOf(g, i))
    .sort();
}

/**
 * The opponent (p1 defends) declares nothing; p2's `attacker` hits p1's `target`, no block, no Counter.
 * Stops at whatever decision comes next.
 */
export function swing(g: TestGame, attacker: InstanceId, target: InstanceId): void {
  act(g, { type: 'attack', attacker, target });
}

export function blockStep(g: TestGame): void {
  if (kind(g) === 'block') act(g, { type: 'block', blocker: null });
}

export function counterStep(g: TestGame): void {
  if (kind(g) === 'counter') act(g, { type: 'endCounter' });
}
