/**
 * Shared scenery for the OP-04 independent tests, group 3 (blind: card text and rules only).
 * Every stat a test relies on is noted next to the card. Public API and frozen fixtures only.
 *
 * Decision helpers answer ONE kind of decision each: `pickN` answers a pick for N cards, `settleOrder`
 * answers `order` decisions; nothing here accepts an `optional` on its own.
 */
import type { CardId, InstanceId, PlayerId, PlayerSpec } from '@optcg/engine';
import { act, blockers, decision, play as playPaid, takeDamage, takeMost } from '../helpers.ts';
import { choices, kind, LEAD, myTurn, PURPLE, RED, side, theirTurn } from './kit.ts';
import type { TestGame } from '../../fixtures/index.ts';

export * from './kit.ts';

export const LD = {
  /** OP04-040 Queen: Blue/Yellow Leader, 5000, 4 Life, {Animal Kingdom Pirates}. [DON!! x1][When Attacking] only. */
  akpBlue: 'OP04-040',
  /** ST03-001 Crocodile: Blue Leader, 5000, 5 Life, {Baroque Works}/{Seven Warlords}. [Activate: Main] only. */
  baroqueBlue: 'ST03-001',
  /** ST04-001 Kaido: Purple Leader, 5000, 5 Life, {Animal Kingdom Pirates}/{Four Emperors}. [Activate: Main] only. */
  akpPurple: 'ST04-001',
  /** OP03-058 Iceburg: Purple Leader, 5000, 5 Life, {Galley-La Company}/{Water Seven}. Cannot attack; [Activate: Main] only. */
  waterSeven: 'OP03-058',
  /** OP01-062 Crocodile: Blue/Purple Leader, 5000, 4 Life, {Baroque Works}. Reacts to Events only. */
  baroquePurple: 'OP01-062',
  /** ST01-001 Luffy: Red Leader, 5000, 5 Life, {Straw Hat Crew}. Neither AKP, Baroque Works nor Water Seven. */
  luffy: 'ST01-001',
} as const;

export const SC = {
  /** OP01-010 Komachiyo: Red, cost 1, 3000, Counter +1000, {Animal}/{Land of Wano}. */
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
  /** OP02-020 LittleOars Jr.: Red, cost 7, 9000, Counter +1000. */
  c7: 'OP02-020',
  /** OP12-005 Shiki: Red, cost 8, 10000, Counter +1000. */
  c8: 'OP12-005',
  /** P-041 Monkey.D.Luffy: Purple, cost 10, 12000, Counter +1000, vanilla. */
  c10: 'P-041',
  /** OP04-047 Ice Oni: Blue, cost 8, 0 power, Counter +1000, {Animal Kingdom Pirates}/{Plague}. Has an effect (not used here). */
  iceOni: 'OP04-047',
  /** ST04-009 Ginrummy: Purple, cost 1, 3000, Counter +1000, {Animal Kingdom Pirates}/{SMILE}, vanilla. */
  akp1: 'ST04-009',
  /** ST04-007 Sheepshead: Purple, cost 2, 4000, Counter +1000, {Animal Kingdom Pirates}/{SMILE}, vanilla. */
  akp2: 'ST04-007',
  /** EB01-025 Fourtricks: Blue, cost 3, 5000, Counter +1000, {Animal Kingdom Pirates}/{SMILE}, vanilla. */
  akp3: 'EB01-025',
  /** ST38-014 Mr.9: Black, cost 4, 6000, Counter +1000, {Baroque Works}, vanilla. */
  bw4: 'ST38-014',
  /** ST38-002 Ms. Wednesday: Blue, cost 5, 6000, Counter +2000, {Baroque Works}, vanilla. */
  bw5: 'ST38-002',
  /** OP14-095 Mr.9: Black, cost 5, 6000, Counter +2000, {Baroque Works}, vanilla. */
  bw5b: 'OP14-095',
  /** OP03-061 Kiwi & Mozu: Purple, cost 2, 4000, Counter +1000, {Water Seven}/{Franky Family}, vanilla. */
  ws2: 'OP03-061',
  /** OP18-035 Michael & Hoichael: Green, cost 3, 5000, {Water Seven}, vanilla. */
  ws3: 'OP18-035',
  /** ST05-007 Gordon: Purple, cost 1, 3000, Counter +1000, {FILM}. */
  g1: 'ST05-007',
  /** OP02-060 Mohji: Blue, cost 1, 3000, Counter +1000, {Buggy Pirates}. */
  m1: 'OP02-060',
  /** ST38-015 Don't Be So Full of Yourself. Fish Bait.: Blue Event, cost 1, "[Main] If your Leader's type includes "Baroque Works", return/place...": a no-op with a non-Baroque Leader. No [Trigger]. */
  eventMain: 'ST38-015',
  /** OP05-057 Hound Blaze: Blue Event, cost 2, [Main] +3000 power then place a Character cost 2 or less; "[Trigger] Return up to 1 Character with a cost of 3 or less to the owner's hand." */
  eventTrigger: 'OP05-057',
  /** OP11-059 Gum-Gum King Cobra: Blue Event, cost 1, "[Counter] Up to 1 of your Leader or Character cards gains +2000 power during this battle. ..." */
  eventCounter: 'OP11-059',
} as const;

export const fillN = (card: CardId, n: number): CardId[] => Array.from({ length: n }, () => card);

/** p1's Main Phase. Defaults: 10 active DON!! (0 in the DON!! deck), Luffy opponent with Red filler. */
export function mine(
  p1: Partial<PlayerSpec> = {},
  p2: Partial<PlayerSpec> = {},
  leader: string = LD.akpBlue,
  filler: CardId = PURPLE,
): TestGame {
  return myTurn(
    side(leader, filler, { costArea: { active: 10, rested: 0 }, ...p1 }),
    side(LEAD.luffy, RED, p2),
  );
}

/** p2's Main Phase (p1 defends). */
export function theirs(
  p1: Partial<PlayerSpec> = {},
  p2: Partial<PlayerSpec> = {},
  leader: string = LD.akpBlue,
  filler: CardId = PURPLE,
): TestGame {
  return theirTurn(
    side(leader, filler, { costArea: { active: 5, rested: 0 }, ...p1 }),
    side(LEAD.luffy, RED, p2),
  );
}

/** Play a card from p1's hand by card id, paying from active DON!!. */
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

/** Pick the first `n` offered card instances of the pending `choose` (a pick for N cards, nothing else). */
export function pickN(g: TestGame, n: number): InstanceId[] {
  const picked: InstanceId[] = [];
  for (let i = 0; i < n; i++) {
    const first = choices(g)[0];
    if (!first) throw new Error('nothing to pick');
    act(g, { type: 'pick', choice: first });
    picked.push(first);
  }
  if (kind(g) === 'choose' && g.legal().some((x) => x.type === 'done') && choices(g).length === 0)
    act(g, { type: 'done' });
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

/** The defender neither blocks nor counters (stops at an effect decision if one is pending). */
export function pass(g: TestGame): void {
  if (decision(g)?.kind === 'block') act(g, { type: 'block', blocker: null });
  if (decision(g)?.kind === 'counter') act(g, { type: 'endCounter' });
}

/** OP06-019 Blue Dragon Seal Water Stream: Red Event, cost 3, "[Main] K.O. up to 1 of your opponent's Characters with 5000 power or less." */
export const KO_EVENT = 'OP06-019';

/** p2 (active, with KO_EVENT in hand and 5 active DON!!) K.O.s `target` with that Event. */
export function koByEffect(g: TestGame, target: InstanceId): void {
  playPaid(g, g.find('p2', 'hand', KO_EVENT));
  act(g, { type: 'pick', choice: target });
  if (kind(g) === 'choose' && g.legal().some((x) => x.type === 'done')) act(g, { type: 'done' });
}

/**
 * Drive the deciding player's effect decisions: say yes to every `optional` that can be used (decline the rest), pick whichever of `wants`
 * (instances, in any order) the current `choose` offers (once each), finish an "up to" pick with `done`
 * when nothing wanted is offered, answer `order` decisions. Stops at a Main/Block/Counter decision or
 * when the decision passes to someone else. Use only where every question is one the test wants answered.
 */
export function drive(g: TestGame, wants: InstanceId[] = [], who: PlayerId = 'p1'): void {
  const left = [...wants];
  for (let i = 0; i < 20; i++) {
    const d = decision(g);
    if (!d || d.player !== who || d.kind === 'main') return;
    if (d.kind === 'optional') {
      // "use" is unavailable when the cost cannot be paid (the only legal answer is then to decline)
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

/** p2's Leader attacks p1's Leader, p1 does not block; stops in the Counter Step. */
export function toCounterStep(g: TestGame, attacker?: InstanceId): void {
  act(g, { type: 'attack', attacker: attacker ?? g.leader('p2'), target: g.leader('p1') });
  if (decision(g)?.kind === 'block') act(g, { type: 'block', blocker: null });
}

/** From the Counter Step: no more Counters; damage is dealt and the [Trigger] question (if any) is pending. */
export function toDamage(g: TestGame): void {
  if (decision(g)?.kind === 'counter') act(g, { type: 'endCounter' });
}

export { act, blockers, decision, takeDamage, takeMost };
