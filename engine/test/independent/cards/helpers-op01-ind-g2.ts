/**
 * Helpers for the OP-01 independent tests, group 2 (OP01-020 .. OP01-044, the cards listed in the brief).
 * Public API, frozen fixtures and the shared kit only. Scenery stats are noted next to each constant.
 */
import type { InstanceId } from '@optcg/engine';
import type { TestGame } from '../../fixtures/index.ts';
import { act, attack, passBlock } from '../helpers.ts';
import { at, kind, pos, type Side } from './helpers-op06-ind-g1.ts';

export * from './helpers-op06-ind-g1.ts';

/** Leaders as scenery. */
export const LD1 = {
  /** OP01-031 Kouzuki Oden: Green, 5000, 5 Life, {Land of Wano}/{Kouzuki Clan}. Own [Activate: Main] only. */
  oden: 'OP01-031',
} as const;

/** Vanilla scenery Characters (no text, no [Trigger]) that these tests rely on. */
export const SC1 = {
  /** P-015 Sunny-Kun: Red, cost 1, 3000, Counter +1000, {FILM}/{Straw Hat Crew}. */
  c1: 'P-015',
  /** OP01-012 Sai: Red, cost 2, 4000, Counter +1000, Slash. */
  c2: 'OP01-012',
  /** OP01-023 Marco: Red, cost 3, 5000, Counter +1000. */
  c3: 'OP01-023',
  /** OP01-018 Hajrudin: Red, cost 4, 6000, Counter +1000, Strike. */
  c4: 'OP01-018',
  /** OP02-006 Kingdew: Red, cost 5, 7000, Counter +1000, Strike. */
  c5: 'OP02-006',
  /** OP02-007 Thatch: Red, cost 6, 8000, Counter +1000. */
  c6: 'OP02-007',
  /** OP02-020 LittleOars Jr.: Red, cost 7, 9000, Counter +1000. */
  c7: 'OP02-020',
  /** OP02-003 Atmos: Red, cost 4, 6000, Slash (not Strike). */
  slash6000: 'OP02-003',
  /** OP01-036 Otsuru: Green, cost 1, 3000, Counter +1000, {Land of Wano}. */
  wano1: 'OP01-036',
  /** OP01-043 Shinobu: Green, cost 3, 5000, Counter +1000, {Land of Wano}. */
  wano3: 'OP01-043',
  /** OP01-092 Urashima: Purple, cost 7, 9000, Counter +1000, {Land of Wano}. */
  wano7: 'OP01-092',
  /** OP01-010 Komachiyo: Red, cost 1, 3000, Counter +1000, {Animal}/{Land of Wano}, Strike. */
  wanoRed: 'OP01-010',
  /** OP01-037 Kawamatsu: Green, cost 2, 3000, {Fish-Man}/{Land of Wano}/{The Akazaya Nine}. [Trigger] Play this card only. */
  akaza2: 'OP01-037',
  /** OP12-025 Kin'emon: Green, cost 6, 8000, {Land of Wano}/{The Akazaya Nine}. Vanilla. */
  akaza6: 'OP12-025',
  /** OP02-028 Usopp: Green, cost 3, 5000, {FILM}/{Straw Hat Crew}. Vanilla. */
  shc3: 'OP02-028',
  /** OP04-007 Sanji: Red, cost 1, 3000, {Alabasta}/{Straw Hat Crew}. Vanilla. */
  shc1: 'OP04-007',
  /** OP01-026 Gum-Gum Fire-Fist Pistol Red Hawk: Red Event, {Straw Hat Crew}/{Supernovas} (a Straw Hat Crew card that is not a Character). */
  shcEvent: 'OP01-026',
} as const;

/** Deck lists with a known top: the first entries are the top of the deck. */
export const fillTo = (top: string[], total: number, filler: string): string[] => [
  ...top,
  ...Array.from({ length: total - top.length }, () => filler),
];

/** The sorted card ids of an instance list. */
export const cardsOf = (g: TestGame, ids: InstanceId[]) => ids.map((i) => g.card(i).card).sort();

/**
 * p2 (active) attacks p1's Leader with `attacker`; p1 declines to block and is now in the Counter
 * Step (the pending decision is p1's `counter`).
 */
export function counterStep(
  p1: Side,
  p2: Side,
  attacker: string,
  target?: (g: TestGame) => InstanceId,
) {
  const g = pos(p1, p2, 'p2');
  const atk = at(g, 'p2', 'characters', attacker);
  attack(g, atk, target ? target(g) : g.leader('p1'));
  passBlock(g);
  if (kind(g) !== 'counter') throw new Error(`expected the Counter Step, got ${kind(g)}`);
  return { g, atk };
}

/** End the Counter Step and let the battle finish (decline any [Trigger]). */
export function closeCounter(g: TestGame): void {
  act(g, { type: 'endCounter' });
  for (let i = 0; i < 6 && kind(g) === 'trigger'; i++) act(g, { type: 'trigger', activate: false });
}

/**
 * An "up to" pick over cards in a hidden zone may be asked even when nothing qualifies (the question
 * must not reveal the hand, DECISIONS 2026-11 hidden gate). Close such an empty question.
 */
export function closeEmptyPick(g: TestGame): void {
  if (kind(g) === 'choose' && !g.legal().some((a) => a.type === 'pick')) act(g, { type: 'done' });
}
