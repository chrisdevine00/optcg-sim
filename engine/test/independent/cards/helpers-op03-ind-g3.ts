/**
 * Shared scenery for the OP-03 independent tests, group 3 (blind: card text and rules only).
 * Every stat a test relies on is noted next to the card. Public API and frozen fixtures only.
 *
 * Decision helpers answer ONE kind of decision each; nothing here accepts an `optional` on its own
 * unless the name says so.
 */
import type { CardId, InstanceId, PlayerId, PlayerSpec } from '@optcg/engine';
import { act, decision, play as playPaid } from '../helpers.ts';
import { choices, kind, myTurn, side, theirTurn } from './kit.ts';
import type { TestGame } from '../../fixtures/index.ts';

export * from './kit.ts';
export { act, decision, takeDamage, blockers } from '../helpers.ts';

export const LD = {
  /** OP03-058 Iceburg: Purple Leader, 5000, 5 Life, {Galley-La Company}/{Water Seven}. Cannot attack. */
  ws: 'OP03-058',
  /** OP02-071 Magellan: Purple Leader, 6000, 5 Life, {Impel Down}. Only a [Your Turn] power gain. */
  impel: 'OP02-071',
  /** ST04-001 Kaido: Purple Leader, 5000, 5 Life, {Animal Kingdom Pirates}. Neither Galley-La, Water Seven nor Impel Down. */
  purple: 'ST04-001',
  /** ST03-001 Crocodile: Blue Leader, 5000, 5 Life, {Baroque Works}. */
  blue: 'ST03-001',
  /** ST01-001 Luffy: Red Leader, 5000, 5 Life. The neutral opponent. */
  luffy: 'ST01-001',
} as const;

export const SC = {
  /** OP01-010 Komachiyo: Red, cost 1, 3000, Counter +1000, vanilla. */
  c1: 'OP01-010',
  /** OP01-012 Sai: Red, cost 2, 4000, Counter +1000, vanilla. */
  c2: 'OP01-012',
  /** OP01-023 Marco: Red, cost 3, 5000, Counter +1000, vanilla. */
  c3: 'OP01-023',
  /** OP01-018 Hajrudin: Red, cost 4, 6000, Counter +1000, vanilla. */
  c4: 'OP01-018',
  /** OP02-006 Kingdew: Red, cost 5, 7000, Counter +1000, vanilla. */
  c5: 'OP02-006',
  /** OP02-007 Thatch: Red, cost 6, 8000, Counter +1000, vanilla. */
  c6: 'OP02-007',
  /** ST05-007 Gordon: Purple, cost 1, 3000, Counter +1000, {FILM}, vanilla. Deck/Life filler. */
  purpleFill: 'ST05-007',
  /** OP02-060 Mohji: Blue, cost 1, 3000, Counter +1000, {Buggy Pirates}, vanilla. */
  blueFill: 'OP02-060',
  /** OP03-061 Kiwi & Mozu: Purple, cost 2, 4000, Counter +1000, {Water Seven}/{The Franky Family}, vanilla. */
  ws2: 'OP03-061',
  /** OP03-041 Usopp: Blue, cost 4, 5000, [Rush], {East Blue}. A blue [Usopp]. */
  usopp: 'OP03-041',
  /** OP02-028 Usopp: Green, cost 3, 5000, {Straw Hat Crew}. A [Usopp] that is not blue. */
  usoppGreen: 'OP02-028',
  /** OP03-054 Usopp's Rubber Band of Doom!!!: Blue Event, cost 1, [Trigger] Draw 1 and may trash 1 from the top. */
  trigDraw: 'OP03-054',
  /** OP06-019 Blue Dragon Seal Water Stream: Red Event, cost 3, "[Main] K.O. up to 1 of your opponent's Characters with 5000 power or less." */
  koEvent: 'OP06-019',
} as const;

export const fillN = (card: CardId, n: number): CardId[] => Array.from({ length: n }, () => card);

/** p1's Main Phase, 10 active DON!!. */
export function mine(
  p1: Partial<PlayerSpec> = {},
  p2: Partial<PlayerSpec> = {},
  leader: string = LD.purple,
  filler: CardId = SC.purpleFill,
): TestGame {
  return myTurn(
    side(leader, filler, { costArea: { active: 10, rested: 0 }, ...p1 }),
    side(LD.luffy, SC.c1, p2),
  );
}

/** p2's Main Phase (p1 defends), 5 active DON!! for p1. */
export function theirs(
  p1: Partial<PlayerSpec> = {},
  p2: Partial<PlayerSpec> = {},
  leader: string = LD.purple,
  filler: CardId = SC.purpleFill,
): TestGame {
  return theirTurn(
    side(leader, filler, { costArea: { active: 5, rested: 0 }, ...p1 }),
    side(LD.luffy, SC.c1, p2),
  );
}

export function playCard(g: TestGame, id: CardId, who: PlayerId = 'p1'): void {
  playPaid(g, g.find(who, 'hand', id));
}

export const handIds = (g: TestGame, p: PlayerId = 'p1') =>
  g
    .zone(p, 'hand')
    .map((c) => c.card)
    .sort();
export const trashIds = (g: TestGame, p: PlayerId = 'p1') => g.zone(p, 'trash').map((c) => c.card);
export const deckIds = (g: TestGame, p: PlayerId = 'p1') => g.zone(p, 'deck').map((c) => c.card);
export const lifeIds = (g: TestGame, p: PlayerId = 'p1') => g.zone(p, 'life').map((c) => c.card);
export const charIds = (g: TestGame, p: PlayerId = 'p1') =>
  g
    .zone(p, 'characters')
    .map((c) => c.card)
    .sort();

/** Pick the first `n` offered instances of the pending `choose`. */
export function pickN(g: TestGame, n: number): InstanceId[] {
  const picked: InstanceId[] = [];
  for (let i = 0; i < n; i++) {
    const first = choices(g)[0];
    if (!first) throw new Error('nothing to pick');
    act(g, { type: 'pick', choice: first });
    picked.push(first);
  }
  return picked;
}

/** Answer pending `order` decisions with the first listed option. */
export function settleOrder(g: TestGame): void {
  for (let i = 0; i < 10; i++) {
    const a = g.legal().find((x) => x.type === 'order');
    if (!a) return;
    g.act(a);
  }
}

/** If an "up to" pick is still open, finish it with `done`. */
export function finishIfAsked(g: TestGame): void {
  if (kind(g) === 'choose' && g.legal().some((x) => x.type === 'done')) act(g, { type: 'done' });
}

/** p2's Leader attacks p1's Leader; the Block Step decision is now pending. */
export function oppAttackLeader(g: TestGame): void {
  act(g, { type: 'attack', attacker: g.leader('p2'), target: g.leader('p1') });
}

/** The defender neither blocks nor counters; stops at an effect decision if one is pending. */
export function pass(g: TestGame): void {
  if (decision(g)?.kind === 'block') act(g, { type: 'block', blocker: null });
  if (decision(g)?.kind === 'counter') act(g, { type: 'endCounter' });
}

/**
 * Drive the deciding player's effect decisions: say yes to every usable `optional` (decline the rest),
 * pick whichever of `wants` the current `choose` offers, `done` when none is wanted, answer `order`.
 * Stops at a Main/Block/Counter decision or when the decision passes to someone else.
 */
export function drive(g: TestGame, wants: InstanceId[] = [], who: PlayerId = 'p1'): void {
  const left = [...wants];
  for (let i = 0; i < 20; i++) {
    const d = decision(g);
    if (!d || d.player !== who || d.kind === 'main') return;
    if (d.kind === 'optional') {
      const canUse = g.legal().some((x) => x.type === 'optional' && x.accept);
      act(g, { type: 'optional', accept: canUse });
    } else if (d.kind === 'order') {
      settleOrder(g);
    } else if (d.kind === 'choose') {
      const offered = choices(g);
      const w = left.find((x) => offered.includes(x));
      if (w) {
        left.splice(left.indexOf(w), 1);
        act(g, { type: 'pick', choice: w });
      } else if (g.legal().some((x) => x.type === 'done')) act(g, { type: 'done' });
      else return;
    } else return;
  }
}

/** p2's Character `attacker` attacks p1's `target`; p1 does not block or counter; stops at damage decisions. */
export function oppHits(g: TestGame, attacker: InstanceId, target: InstanceId): void {
  act(g, { type: 'attack', attacker, target });
  pass(g);
}

/** p2 (active, KO event in hand, 5 active DON!!) K.O.s `target` with OP06-019. */
export function koByEffect(g: TestGame, target: InstanceId): void {
  playPaid(g, g.find('p2', 'hand', SC.koEvent));
  act(g, { type: 'pick', choice: target });
  if (kind(g) === 'choose' && g.legal().some((x) => x.type === 'done')) act(g, { type: 'done' });
}

/** Answer the "how many DON!! cards will you add (up to 1)" count question, if it is the pending decision. */
export function addDonCount(g: TestGame, n: 0 | 1): void {
  const d = decision(g);
  if (d?.kind === 'choose' && d.purpose === 'mode' && d.options?.some((o) => o.id === String(n))) {
    act(g, { type: 'pick', choice: { option: String(n) } });
  }
}
