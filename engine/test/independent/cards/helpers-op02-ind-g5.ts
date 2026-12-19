/**
 * Helpers for the OP-02 independent tests, group 5 (OP02-100 .. OP02-121 plus OP02-002, 064, 071).
 * Public API, frozen fixtures and ./kit.ts only. Scenery stats are noted next to each constant.
 */
import type { InstanceId } from '@optcg/engine';
import type { TestGame } from '../../fixtures/index.ts';
import { act, canAttack, decision, endTurn, play } from '../helpers.ts';
import { activate, choose, decline } from './kit.ts';
import { drive } from './helpers-op03-ind-g5.ts';

export * from './helpers-op03-ind-g5.ts';
export { act, canAttack, decision, endTurn, play };

/** Scenery that is not in the OP-03 helper. */
export const SC = {
  /** OP09-072 Franky: Purple, cost 4, 5000, [Blocker]. */
  blocker4: 'OP09-072',
  /** EB03-019 Wanda: Blue, cost 6, 7000, [Blocker], no other text. */
  blocker6: 'EB03-019',
  /** OP18-115 Ten Finger Pistol: Event, cost 4. [Main] K.O. up to 1 of your opponent's Characters with a cost of 5 or less. */
  pistol: 'OP18-115',
  /** OP06-075 Count Battler: Purple, cost 2, 3000. [On Play] DON!! -1: rest up to 2 opposing Characters with a cost of 2 or less. */
  battler: 'OP06-075',
  /** OP03-020 Striker: Red Stage, cost 1, only an [Activate: Main]. */
  stage1: 'OP03-020',
  /** ST04-017 Stage, cost 3, only an [Activate: Main]. */
  stage3: 'ST04-017',
  /** OP18-075 Stage, cost 5, only an [On Play]. */
  stage5: 'OP18-075',
} as const;

/** The cards of the group. */
export const C = {
  garpLeader: 'OP02-002',
  bentham: 'OP02-064',
  magellan: 'OP02-071',
  jango: 'OP02-100',
  strawberry: 'OP02-101',
  smoker: 'OP02-102',
  sengoku: 'OP02-103',
  sentomaru: 'OP02-104',
  tashigi: 'OP02-105',
  tsuru: 'OP02-106',
  hina: 'OP02-110',
  fullbody: 'OP02-111',
  bellmere: 'OP02-112',
  helmeppo: 'OP02-113',
  borsalino: 'OP02-114',
  garp: 'OP02-115',
  iceAge: 'OP02-117',
  jewel: 'OP02-118',
  volcano: 'OP02-119',
  uta: 'OP02-120',
  kuzan: 'OP02-121',
} as const;

export const cost = (g: TestGame, i: InstanceId): number | null => g.card(i).cost;

/**
 * Play `card` from p1's hand and answer the decisions that follow with `targets` (a "you may" is
 * accepted). Targets are picked in the first `choose` that offers them.
 */
export function playAndChoose(g: TestGame, card: InstanceId, targets: InstanceId[] = []): void {
  play(g, card);
  settle(g, targets);
}

/** Say yes to every "you may", pick `targets` in the next target choice, and finish with done. */
export function settle(g: TestGame, targets: InstanceId[] = [], yes = true): void {
  for (let i = 0; i < 12; i++) {
    const d = decision(g);
    if (!d) return;
    if (d.kind === 'optional') {
      if (yes) act(g, { type: 'optional', accept: true });
      else decline(g);
      continue;
    }
    if (d.kind === 'choose' && d.purpose !== 'cost') {
      if (targets.length) choose(g, targets);
      else if (g.legal().some((a) => a.type === 'done')) act(g, { type: 'done' });
      return;
    }
    if (d.kind === 'choose') {
      // a cost pick (DON!! class, or a card): take the first legal pick
      const p = g.legal().find((a) => a.type === 'pick');
      if (p) {
        g.act(p);
        continue;
      }
      return;
    }
    return;
  }
}

/**
 * p1 uses OP02-112 Bell-mere (already on p1's field) to give `target` -1 cost this turn, and takes the
 * +1000 power for `boost`. Use it to make a cost-1 Character cost 0.
 */
export function bellmere(g: TestGame, target: InstanceId, boost: InstanceId): void {
  const bell = g.find('p1', 'characters', 'OP02-112');
  activate(g, bell);
  drive(g, 'p1', { want: [target, boost] });
}

/**
 * Accept a "DON!! -N" cost and return DON!! from the given class ('costActive' or 'costRested'),
 * falling back to the first legal class when that one runs out. Stops at the first decision that
 * is neither the "you may" nor the DON!! pick, so a target choice that follows is left pending.
 */
export function returnDon(g: TestGame, from: 'costActive' | 'costRested', yes = true): void {
  for (let i = 0; i < 8; i++) {
    const d = decision(g);
    if (!d) return;
    if (d.kind === 'optional') {
      act(g, { type: 'optional', accept: yes });
      if (!yes) return;
      continue;
    }
    if (d.kind === 'choose' && d.purpose === 'cost') {
      const picks = g.legal().filter((a) => a.type === 'pick');
      const want = picks.find(
        (a) => typeof a.choice === 'object' && 'from' in a.choice && a.choice.from === from,
      );
      const p = want ?? picks[0];
      if (!p) return;
      g.act(p);
      continue;
    }
    return;
  }
}
