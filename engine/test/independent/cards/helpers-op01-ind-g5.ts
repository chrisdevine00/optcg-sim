/**
 * Helpers for the independent tests of OP-01 group 5 (OP01-097 to OP01-121, Purple plus Yamato).
 * Public API, frozen fixtures and the shared kit only. Scenery stats are noted next to each constant.
 */
import type { CardId, InstanceId, PlayerId, PlayerSpec } from '@optcg/engine';
import type { TestGame } from '../../fixtures/index.ts';
import {
  act,
  attack,
  attackTargets,
  canAttack,
  decision,
  endTurn,
  FILL,
  isLegal,
  L,
  passBlock,
  passCounter,
  play,
  takeDamage,
  takeMost,
} from '../helpers.ts';
import {
  accept,
  choices,
  decline,
  donOf,
  kind,
  myTurn,
  offered,
  payDon,
  side,
  theirTurn,
} from './kit.ts';

export * from './kit.ts';
export {
  act,
  attack,
  attackTargets,
  canAttack,
  decision,
  endTurn,
  isLegal,
  passBlock,
  passCounter,
  play,
  takeDamage,
  takeMost,
};

/** ST04-001 Kaido: Purple Leader, 5000, 5 Life, no automatic effect. The side under test. */
export const MINE = L.purpleKaido;
/** ST01-001 Monkey.D.Luffy: Red Leader, 5000, 5 Life, only an [Activate: Main]. The opponent. */
export const OPP = L.redLuffy;

/** Scenery Characters. Stats noted; none has an effect that fires in these tests. */
export const SC = {
  /** ST05-007 Gordon: Purple, cost 1, 3000, Counter +1000, {FILM}. */
  gordon: FILL.purple,
  /** P-015 Sunny-Kun: Red, cost 1, 3000, Counter +1000. */
  sunny: FILL.red,
  /** OP01-012 Sai: Red, cost 2, 4000, Counter +1000. */
  sai: 'OP01-012',
  /** OP01-023 Marco: Red, cost 3, 5000, Counter +1000. */
  marco: 'OP01-023',
  /** OP01-018 Hajrudin: Red, cost 4, 6000, Counter +1000. */
  hajrudin: 'OP01-018',
  /** OP02-006 Kingdew: Red, cost 5, 7000, Counter +1000. */
  kingdew: 'OP02-006',
  /** OP02-007 Thatch: Red, cost 6, 8000, Counter +1000. */
  thatch: 'OP02-007',
  /** OP02-020 LittleOars Jr.: Red, cost 7, 9000, Counter +1000. */
  littleOars: 'OP02-020',
} as const;

/** The deck filler of both sides (vanilla). */
export const PURPLE_FILL = FILL.purple;
export const RED_FILL = FILL.red;

/** p1's Main Phase (p1 went first, turn 3). `a` is the side under test (Purple Leader). */
export function mine(a: Partial<PlayerSpec> = {}, b: Partial<PlayerSpec> = {}): TestGame {
  return myTurn(side(MINE, PURPLE_FILL, a), side(OPP, RED_FILL, b));
}

/** p2's Main Phase (turn 4): p2 attacks, p1 (the side under test) defends. */
export function theirs(a: Partial<PlayerSpec> = {}, b: Partial<PlayerSpec> = {}): TestGame {
  return theirTurn(side(MINE, PURPLE_FILL, a), side(OPP, RED_FILL, b));
}

export const hand = (g: TestGame, p: PlayerId = 'p1') => g.zone(p, 'hand').map((c) => c.card);
export const trash = (g: TestGame, p: PlayerId = 'p1') => g.zone(p, 'trash').map((c) => c.card);
export const chars = (g: TestGame, p: PlayerId = 'p1') =>
  g.zone(p, 'characters').map((c) => c.card);
export const deckOf = (g: TestGame, p: PlayerId = 'p1') => g.zone(p, 'deck').map((c) => c.card);

/** DON!! on the field of `p`: cost area plus given. */
export const fieldDon = (g: TestGame, p: PlayerId = 'p1'): number => {
  const d = donOf(g, p);
  return d.active + d.rested + d.given;
};

/** Cards an open `choose` offers, as card ids, sorted. */
export const offeredCards = (g: TestGame): string[] =>
  choices(g)
    .map((i) => g.card(i).card)
    .sort();

/** Say yes to the pending "you may" cost question (if one is asked) and pay `n` DON!!. */
export function payCost(g: TestGame, n: number, from: 'costActive' | 'costRested' = 'costRested') {
  const who = g.decider;
  if (offered(g, who)) accept(g);
  payDon(g, n, from);
}

/** Decline the pending "you may" cost question. */
export function skipCost(g: TestGame): void {
  const who = g.decider;
  if (!offered(g, who)) throw new Error(`No optional cost question is pending: ${kind(g)}`);
  decline(g);
}

/** p2 (active) attacks p1's `target` with p2's `attacker`; p1's Block Step is pending. */
export function theyAttack(g: TestGame, attacker: CardId, target?: InstanceId): void {
  attack(g, g.find('p2', 'characters', attacker), target ?? g.leader('p1'));
}

/** Finish the open battle with no more blocks or counters; decline Life [Trigger]s. */
export function finishBattle(g: TestGame): void {
  if (kind(g) === 'block') passBlock(g);
  for (let i = 0; i < 10; i++) {
    const k = kind(g);
    if (k === 'counter') act(g, { type: 'endCounter' });
    else if (k === 'trigger') act(g, { type: 'trigger', activate: false });
    else break;
  }
}

/** Instance ids and decision peek for debugging. */
export function peek(g: TestGame): string {
  const d = decision(g);
  return JSON.stringify({
    kind: d?.kind,
    player: d?.player,
    prompt: d?.prompt,
    n: choices(g).length,
  });
}
