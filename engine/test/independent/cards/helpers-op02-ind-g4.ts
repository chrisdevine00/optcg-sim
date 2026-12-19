/**
 * Scenery for the OP-02 independent tests, group 4 (blind: card text and rules only).
 * Every stat a test relies on is noted next to the card. Public API and frozen fixtures only.
 */
import type { CardId, PlayerId, PlayerSpec } from '@optcg/engine';
import { act, decision, passBlock } from '../helpers.ts';
import { myTurn, side, theirTurn } from './kit.ts';
import type { TestGame } from '../../fixtures/index.ts';

export * from './kit.ts';

/** Leaders. */
export const LD = {
  /** OP02-071 Magellan: Purple Leader, 6000, type Impel Down. Only a [Your Turn] power gain. */
  impel: 'OP02-071',
  /** ST04-001 Kaido: Purple Leader, 5000, type Animal Kingdom Pirates (not Impel Down, not Navy). */
  purple: 'ST04-001',
  /** ST01-001 Monkey.D.Luffy: Red Leader, 5000, no Impel Down type. The neutral opponent. */
  luffy: 'ST01-001',
} as const;

/** Vanilla Characters (no effect, no [Trigger]) whose cost and power the tests rely on. */
export const C = {
  /** OP01-010 Komachiyo: Red, cost 1, 3000, Counter +1000. */
  c1: 'OP01-010',
  /** OP01-012 Sai: Red, cost 2, 4000, Counter +1000. */
  c2: 'OP01-012',
  /** OP01-023 Marco: Red, cost 3, 5000, Counter +1000. */
  c3: 'OP01-023',
  /** OP01-018 Hajrudin: Red, cost 4, 6000, Counter +1000. */
  c4: 'OP01-018',
  /** OP02-006 Kingdew: Red, cost 5, 7000, Counter +1000. */
  c5: 'OP02-006',
  /** OP02-007 Thatch: Red, cost 6, 8000, Counter +1000. */
  c6: 'OP02-007',
  /** ST05-007 Gordon: Purple, cost 1, 3000, Counter +1000, type FILM, vanilla. Deck/Life filler. */
  fill: 'ST05-007',
} as const;

/** Cards under test and scenery from OP-02 itself. */
export const OP = {
  shiki: 'OP02-075',
  shiryu: 'OP02-076',
  daifugo: 'OP02-078',
  bullet: 'OP02-079',
  byrnndi: 'OP02-082',
  hannyabal: 'OP02-083',
  magellan: 'OP02-085',
  minokoala: 'OP02-086',
  minotaur: 'OP02-087',
  judgment: 'OP02-089',
  hydra: 'OP02-090',
  venomRoad: 'OP02-091',
  impelDown: 'OP02-092',
  isuka: 'OP02-094',
  onigumo: 'OP02-095',
  kuzan: 'OP02-096',
  koby: 'OP02-098',
  sakazuki: 'OP02-099',
  /** OP02-077 Solitaire: Purple, cost 3, 5000, {SMILE} / {Animal Kingdom Pirates}, vanilla. */
  smile3: 'OP02-077',
  /** OP02-080 Dobon: Purple, cost 2, 4000, {SMILE}, vanilla. */
  smile2: 'OP02-080',
  /** OP01-107 Babanuki: Purple, cost 5, 7000, {SMILE}, vanilla. */
  smile5: 'OP01-107',
  /** OP02-084 Blugori: Purple, cost 1, 3000, {Animal} / {Impel Down}, vanilla. */
  blugori: 'OP02-084',
  /** OP02-063 Mr.1: Blue, cost 1, 1000, {Impel Down}; has an [On Play]. */
  blueImpel: 'OP02-063',
} as const;

export const fillN = (card: CardId, n: number): CardId[] => Array.from({ length: n }, () => card);

/** p1's Main Phase with 10 active DON!!, p2 a neutral Red Leader. */
export function mine(
  p1: Partial<PlayerSpec> = {},
  p2: Partial<PlayerSpec> = {},
  leader: string = LD.purple,
): TestGame {
  return myTurn(
    side(leader, C.fill, { costArea: { active: 10, rested: 0 }, ...p1 }),
    side(LD.luffy, C.c1, p2),
  );
}

/** p2's Main Phase (p1 defends) with 5 active DON!! for p1. */
export function theirs(
  p1: Partial<PlayerSpec> = {},
  p2: Partial<PlayerSpec> = {},
  leader: string = LD.purple,
): TestGame {
  return theirTurn(
    side(leader, C.fill, { costArea: { active: 5, rested: 0 }, ...p1 }),
    side(LD.luffy, C.c1, p2),
  );
}

export const cardsIn = (g: TestGame, p: PlayerId, zone: Parameters<TestGame['zone']>[1]) =>
  g.zone(p, zone).map((c) => c.card);
export const sorted = (g: TestGame, p: PlayerId, zone: Parameters<TestGame['zone']>[1]) =>
  cardsIn(g, p, zone).sort();

/** p2 attacks p1's Leader; p1 passes the Block Step and is in the Counter Step. */
export function toCounterStep(g: TestGame, attacker: string = g.leader('p2')): void {
  act(g, { type: 'attack', attacker, target: g.leader('p1') });
  passBlock(g);
}

export const decisionKind = (g: TestGame) => decision(g)?.kind ?? null;

/** Answer a "how many (up to N)" pick: an `{ option: '<n>' }` pick. */
export function pickNumber(g: TestGame, n: number): void {
  act(g, { type: 'pick', choice: { option: String(n) } });
}

/** End the active player's turn and run through the other player's start so the next Main Phase begins. */
export function endTurnOf(g: TestGame, player: PlayerId): void {
  if (g.decider !== player) throw new Error(`${player} is not the deciding player`);
  act(g, { type: 'endTurn' });
}

/**
 * Pick these targets in whatever order the engine accepts (unordered picks have a canonical order),
 * then confirm with `done` if the same decision is still open.
 */
export function pickAll(g: TestGame, targets: string[]): void {
  const left = [...targets];
  for (let guard = 0; left.length && guard < 10; guard++) {
    const offered = g
      .legal()
      .flatMap((a) => (a.type === 'pick' && typeof a.choice === 'string' ? [a.choice] : []));
    const i = left.findIndex((t) => offered.includes(t));
    if (i < 0) throw new Error(`None of ${left} is offered; offered ${offered}`);
    act(g, { type: 'pick', choice: left[i]! });
    left.splice(i, 1);
  }
  if (g.legal().some((a) => a.type === 'done') && decision(g)?.kind === 'choose') {
    const stillPicking = g.legal().some((a) => a.type === 'pick');
    if (!stillPicking || left.length === 0) act(g, { type: 'done' });
  }
}
