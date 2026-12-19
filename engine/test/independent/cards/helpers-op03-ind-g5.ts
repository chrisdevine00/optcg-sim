/**
 * Helpers for the OP-03 independent tests, group 5 (OP03-100 .. OP03-123). Public API, frozen
 * fixtures and ./kit.ts only. Scenery stats are noted next to each constant.
 */
import type { CardId, InstanceId, PlayerId, PlayerSpec } from '@optcg/engine';
import type { TestGame } from '../../fixtures/index.ts';
import { act, attack, cardIds, decision, fill, passBlock } from '../helpers.ts';
export { attack, blockers, noDefence, passBlock, passCounter } from '../helpers.ts';
import { canFinish, choices, donChoices, kind, myTurn, side, theirTurn } from './kit.ts';

export * from './kit.ts';

/** Leaders as scenery. */
export const LD = {
  /** ST04-001 Kaido: Purple, 5000, 5 Life, {Animal Kingdom Pirates}. Only an [Activate: Main] (DON!! -7). */
  akp: 'ST04-001',
  /** OP11-062 Charlotte Katakuri: Purple, 5000, 5 Life, {Big Mom Pirates}. */
  bmp: 'OP11-062',
  /** ST01-001 Monkey.D.Luffy: Red, 5000, 5 Life, {Straw Hat Crew}. Only an [Activate: Main]. */
  luffy: 'ST01-001',
  /** ST07-001 Charlotte Linlin: Yellow, 5000, {The Four Emperors}/{Big Mom Pirates}, Leader named [Charlotte Linlin]. Only a [DON!! x2] [When Attacking]. */
  linlin: 'ST07-001',
} as const;

/** Vanilla Characters by cost (no text, no [Trigger]). Fillers for hands: any id here. */
export const V = {
  /** OP02-060 Mohji: Blue, cost 1, 3000, Counter +1000, {Buggy Pirates}. */
  c1: 'OP02-060',
  /** OP01-012 Sai: Red, cost 2, 4000, Counter +1000. */
  c2: 'OP01-012',
  /** OP01-023 Marco: Red, cost 3, 5000, Counter +1000, <Special>. */
  c3: 'OP01-023',
  /** OP01-018 Hajrudin: Red, cost 4, 6000, Counter +1000, <Strike>. */
  c4: 'OP01-018',
  /** OP02-006 Kingdew: Red, cost 5, 7000, Counter +1000, <Strike>. */
  c5: 'OP02-006',
  /** OP02-007 Thatch: Red, cost 6, 8000, Counter +1000, <Wisdom>. */
  c6: 'OP02-007',
  /** OP02-020 LittleOars Jr.: Red, cost 7, 9000, Counter +1000. */
  c7: 'OP02-020',
  /** OP12-005 Shiki: Red, cost 8, 10000, Counter +1000. */
  c8: 'OP12-005',
  /** OP04-087 Trafalgar Law: Black, cost 5, 7000, Counter +1000, <Slash>. */
  slash7: 'OP04-087',
  /** ST05-007 Gordon: Purple, cost 1, 3000, Counter +1000. */
  gordon: 'ST05-007',
  /** P-015 Sunny-Kun: Red, cost 1, 3000, Counter +1000. */
  sunny: 'P-015',
  /** OP01-010 Komachiyo: Red, cost 1, 3000, Counter +1000. */
  komachiyo: 'OP01-010',
  /** ST09-011 Monkey.D.Luffy: Yellow, cost 3, 5000, Counter +1000, named [Monkey.D.Luffy]. */
  luffy3: 'ST09-011',
  /** OP09-072 Franky: Purple, cost 4, 5000, [Blocker] (its [On Play] only matters when played). */
  blocker: 'OP09-072',
  /** OP04-007 Sanji: Red, cost 1, 3000, Counter +1000, named [Sanji], {Alabasta}/{Straw Hat Crew}, no text. */
  sanji: 'OP04-007',
  /** OP08-065 Charlotte Smoothie: Purple, cost 7, 9000, {Big Mom Pirates}. */
  bmp7: 'OP08-065',
  /** OP01-104 Speed: Purple Character, cost 2, 3000, "[Trigger] Play this card." (a card with a [Trigger]). */
  speed: 'OP01-104',
} as const;

/** DON!! given to the Leader, Characters and Stage in a spec. */
function givenDon(p: Partial<PlayerSpec>): number {
  const n = (x: unknown) =>
    typeof x === 'object' && x !== null && 'don' in x
      ? Number((x as { don?: number }).don ?? 0)
      : 0;
  return n(p.leader) + (p.characters ?? []).reduce((a, c) => a + n(c), 0) + n(p.stage);
}

/** The rest of the 10 DON!! are active in the cost area, unless the spec says otherwise. */
function don10(p: Partial<PlayerSpec>) {
  return { active: 10 - givenDon(p), rested: 0 };
}

/** p1's Main Phase: Kaido (AKP) Leader vs Luffy, 4 Life and a 15-card deck each, 10 active DON!!. */
export function mine(
  p1: Partial<PlayerSpec> = {},
  p2: Partial<PlayerSpec> = {},
  l1: string = LD.linlin,
  l2: string = LD.luffy,
): TestGame {
  return myTurn(
    side(l1, V.gordon, { costArea: don10(p1), ...p1 }),
    side(l2, V.sunny, { costArea: don10(p2), ...p2 }),
  );
}

/** p2's Main Phase; p1 defends. */
export function theirs(
  p1: Partial<PlayerSpec> = {},
  p2: Partial<PlayerSpec> = {},
  l1: string = LD.linlin,
  l2: string = LD.luffy,
): TestGame {
  return theirTurn(
    side(l1, V.gordon, { costArea: don10(p1), ...p1 }),
    side(l2, V.sunny, { costArea: don10(p2), ...p2 }),
  );
}

/**
 * p1 defends: p2's Leader attacks p1's Leader, no block, no Counter. Stops at p1's [Trigger]
 * decision for the top Life card.
 */
export function triggerHit(
  p1: Partial<PlayerSpec>,
  p2: Partial<PlayerSpec> = {},
  l1: string = LD.linlin,
): TestGame {
  const g = theirs(p1, p2, l1);
  attack(g, g.leader('p2'), g.leader('p1'));
  passBlock(g);
  if (kind(g) === 'counter') act(g, { type: 'endCounter' });
  return g;
}

export function lifeOf(spec: CardId[]): CardId[] {
  return spec;
}

export const hand = (g: TestGame, p: PlayerId = 'p1') => cardIds(g, p, 'hand');
export const trash = (g: TestGame, p: PlayerId = 'p1') => cardIds(g, p, 'trash');
export const chars = (g: TestGame, p: PlayerId = 'p1') => cardIds(g, p, 'characters');
export const deck = (g: TestGame, p: PlayerId = 'p1') => cardIds(g, p, 'deck');
export const lifeCards = (g: TestGame, p: PlayerId = 'p1') => cardIds(g, p, 'life');
export const ids = (
  g: TestGame,
  p: PlayerId,
  zone: Parameters<TestGame['zone']>[1],
  card: CardId,
) =>
  g
    .zone(p, zone)
    .filter((c) => c.card === card)
    .map((c) => c.instance);
export const sorted = (a: string[]) => [...a].sort();
export { fill };

/** Card ids offered by the pending `choose`, sorted. */
export function offeredCards(g: TestGame): string[] {
  return choices(g)
    .map((i) => g.card(i).card)
    .sort();
}

/**
 * Answer every decision owed by `player` until it passes to someone else or reaches a Main, Block,
 * Counter or Trigger decision. Yes to every "you may" (when "yes" is legal), and for `choose`:
 * picks from `want` first (instance ids, one at a time), fills a required minimum with the first
 * offered cards, then finishes. Named options are picked by `option` (id or label match).
 */
export function drive(
  g: TestGame,
  player: PlayerId,
  o: { want?: InstanceId[]; option?: string; yes?: boolean; stopAtTarget?: boolean } = {},
): void {
  const want = [...(o.want ?? [])].sort();
  for (let i = 0; i < 60; i++) {
    const d = decision(g);
    if (!d || d.player !== player) return;
    if (d.kind === 'optional') {
      const canYes = g.legal().some((a) => a.type === 'optional' && a.accept);
      act(g, { type: 'optional', accept: (o.yes ?? true) && canYes });
      continue;
    }
    if (d.kind === 'order') {
      g.act(g.legal().find((a) => a.type === 'order')!);
      continue;
    }
    if (d.kind !== 'choose') return;
    if (d.options && d.options.length > 0) {
      const opt =
        d.options.find((p) => o.option && (p.id === o.option || p.label.includes(o.option))) ??
        d.options[0]!;
      act(g, { type: 'pick', choice: { option: opt.id } });
      continue;
    }
    const don = donChoices(g);
    if (don.length) {
      act(g, { type: 'pick', choice: don[0]! });
      continue;
    }
    const offered = choices(g);
    if (o.stopAtTarget && d.purpose !== 'cost') return;
    const w = want.find((x) => offered.includes(x));
    if (w) {
      want.splice(want.indexOf(w), 1);
      act(g, { type: 'pick', choice: w });
      continue;
    }
    if ((d.min ?? 0) > 0 && offered.length > 0) {
      act(g, { type: 'pick', choice: offered[0]! });
      continue;
    }
    if (canFinish(g)) act(g, { type: 'done' });
    else return;
  }
}

/** True if the deciding player may activate a revealed [Trigger] now. */
export function canTrigger(g: TestGame): boolean {
  return g.legal().some((a) => a.type === 'trigger' && a.activate);
}

/** Activate the revealed [Trigger] (it must be offered). */
export function fireTrigger(g: TestGame): void {
  act(g, { type: 'trigger', activate: true });
}

/** Decline the revealed [Trigger]: the Life card goes to the hand. */
export function skipTrigger(g: TestGame): void {
  act(g, { type: 'trigger', activate: false });
}

/**
 * Answer `player`'s pending decisions from a script: 'yes' / 'no' for an `optional`, an option id
 * ('top', 'bottom') for a named-option `choose`. Stops at the first decision of another kind or
 * of another player, or when the script is used up and the next one is still an `optional`.
 */
export function script(g: TestGame, player: PlayerId, answers: string[]): void {
  const left = [...answers];
  for (let i = 0; i < 30; i++) {
    const d = decision(g);
    if (!d || d.player !== player) return;
    if (d.kind === 'optional') {
      // An option id left over means the engine settled that choice itself (a single candidate).
      while (left.length && left[0] !== 'yes' && left[0] !== 'no') left.shift();
      const a = left.shift();
      if (a === undefined) return;
      act(g, { type: 'optional', accept: a === 'yes' });
    } else if (d.kind === 'choose' && d.options && d.options.length > 0) {
      const a = left.shift();
      if (a === undefined) return;
      act(g, { type: 'pick', choice: { option: a } });
    } else return;
  }
}

/** p1's Character attacks p2's Leader; stops where p1's [When Attacking] decisions begin. */
export function attackLeader(g: TestGame, attacker: InstanceId): void {
  attack(g, attacker, g.leader('p2'));
}

/** The attacker's current power. */
export const power = (g: TestGame, i: InstanceId) => g.power(i);

/** True if the card currently has this keyword. */
export const hasKeyword = (g: TestGame, i: InstanceId, k: string) => g.card(i).keywords.includes(k);
