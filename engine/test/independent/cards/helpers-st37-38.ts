/**
 * Helpers for the independent tests of ST37-xxx, ST38-xxx and the P-xxx promos of step "e".
 * Public API, frozen fixtures and ../kit.ts only. Scenery stats are noted next to each constant.
 */
import {
  queries,
  type CardId,
  type InstanceId,
  type PlayerId,
  type PlayerSpec,
} from '@optcg/engine';
import { scenario, type TestGame } from '../../fixtures/index.ts';
import { act, attack, decision, passBlock } from '../helpers.ts';
import { choices, kind } from './kit.ts';

export * from './kit.ts';

/** Leaders used as scenery. */
export const LD = {
  /** ST01-001 Monkey.D.Luffy: Red, 5000, 5 Life, {Straw Hat Crew}/{Supernovas}. Only an [Activate: Main]. */
  luffy: 'ST01-001',
  /** ST03-001 Crocodile: Blue, 5000, 5 Life, {Baroque Works}/{Seven Warlords}. Only an [Activate: Main] (DON!! -4). */
  croc: 'ST03-001',
  /** OP04-001 Nefeltari Vivi: Blue/Red, 5000, 5 Life, {Alabasta}. Cannot attack; has an [Activate: Main]. */
  vivi: 'OP04-001',
  /** ST02-001 Eustass"Captain"Kid: Green, 5000, 5 Life, {Supernovas}/{Kid Pirates}. */
  kid: 'ST02-001',
  /** ST04-001 Kaido: Purple, 5000, 5 Life. */
  kaido: 'ST04-001',
  /** ST09-001 Yamato: Yellow, 5000, 5 Life, {Land of Wano}. */
  yamato: 'ST09-001',
  /** OP02-001 Edward.Newgate: Red, 6000, 6 Life, {The Four Emperors}/{Whitebeard Pirates}. */
  newgate: 'OP02-001',
} as const;

/** Vanilla Characters: cost/power given in the key. Types noted where a test depends on them. */
export const VN = {
  /** P-015 Sunny-Kun: Red, cost 1, 3000, Counter +1000, {FILM}/{Straw Hat Crew}. */
  c1: 'P-015',
  /** ST06-009 Fullbody: Black, cost 2, 4000, Counter +1000, {Navy}. */
  c2: 'ST06-009',
  /** OP01-023 Marco: Red, cost 3, 5000, Counter +1000, {Former Whitebeard Pirates}. */
  c3: 'OP01-023',
  /** OP01-018 Hajrudin: Red, cost 4, 6000, Counter +1000. */
  c4: 'OP01-018',
  /** OP02-006 Kingdew: Red, cost 5, 7000, Counter +1000, {Whitebeard Pirates}. */
  c5: 'OP02-006',
  /** OP02-007 Thatch: Red, cost 6, 8000, Counter +1000, {Whitebeard Pirates}. */
  c6: 'OP02-007',
  /** OP02-020 LittleOars Jr.: Red, cost 7, 9000, Counter +1000. */
  c7: 'OP02-020',
  /** OP12-005 Shiki: Red, cost 8, 10000, Counter +1000. */
  c8: 'OP12-005',
  /** P-041 Monkey.D.Luffy: Purple, cost 10, 12000, Counter +1000. */
  c10: 'P-041',
  /** OP02-060 Mohji: Blue, cost 1, 3000, Counter +1000. */
  mohji: 'OP02-060',
  /** ST05-007 Gordon: Purple, cost 1, 3000, Counter +1000. */
  gordon: 'ST05-007',
} as const;

/** Vanilla {Alabasta} Characters. */
export const AL = {
  /** ST01-003 Karoo: Red, cost 1, 3000, Counter +1000, {Animal}/{Alabasta}. */
  c1: 'ST01-003',
  /** ST01-009 Nefeltari Vivi: Red, cost 2, 4000, Counter +1000, {Alabasta}. */
  c2: 'ST01-009',
  /** ST37-004 Tony Tony.Chopper: Red, cost 4, 6000, Counter +1000, {Animal}/{Alabasta}/{Straw Hat Crew}. */
  c4: 'ST37-004',
  /** OP13-011 Nefeltari Cobra: Red, cost 5, 6000, Counter +2000, {Alabasta}. */
  c5: 'OP13-011',
  /** ST37-011 Smoker: Blue, cost 6, 8000, Counter +1000, {Alabasta}/{Navy}. */
  c6: 'ST37-011',
} as const;

/** Vanilla {Baroque Works} Characters. */
export const BW = {
  /** ST38-014 Mr.9: Black, cost 4, 6000, Counter +1000, {Baroque Works}. */
  c4: 'ST38-014',
  /** ST38-002 Ms. Wednesday: Blue, cost 5, 6000, Counter +2000, {Baroque Works}. */
  c5: 'ST38-002',
  /** OP14-095 Mr.9: Black, cost 5, 6000, Counter +2000, {Baroque Works}. */
  c5b: 'OP14-095',
  /** OP02-053 Crocodile: Blue, cost 5, 7000, Counter +1000, {Impel Down}/{Former Baroque Works}. */
  formerC5: 'OP02-053',
  /** OP09-055 Mr.1(Daz.Bonez): Blue, cost 5, 7000, {Former Baroque Works}/{Cross Guild}. */
  formerC5b: 'OP09-055',
} as const;

export const times = (n: number, card: CardId): CardId[] => Array.from({ length: n }, () => card);

export interface Side extends Partial<Omit<PlayerSpec, 'leader'>> {
  leader?: PlayerSpec['leader'];
}

/**
 * A Main Phase position. `who` is the active player (default p1; p2 means turn 4, p1 went first).
 * Defaults: Luffy Leader, 10 active DON!!, 3 Life of Mohji, a 10-card deck of Gordon, empty hand.
 */
export function pos(p1: Side = {}, p2: Side = {}, who: PlayerId = 'p1'): TestGame {
  const side = (s: Side, filler: CardId): PlayerSpec => ({
    leader: LD.luffy,
    deck: times(10, filler),
    life: times(3, VN.mohji),
    costArea: { active: 10, rested: 0 },
    ...s,
  });
  return scenario({
    turn: who === 'p1' ? 3 : 4,
    activePlayer: who,
    firstPlayer: 'p1',
    p1: side(p1, VN.gordon),
    p2: side(p2, VN.mohji),
  });
}

/** Instance id of the first copy of `card` in a zone. */
export const at = (
  g: TestGame,
  p: PlayerId,
  zone: Parameters<TestGame['zone']>[1],
  card: CardId,
  nth = 0,
) => g.find(p, zone, card, nth);

export const ids = (g: TestGame, p: PlayerId, zone: Parameters<TestGame['zone']>[1]): CardId[] =>
  g.zone(p, zone).map((c) => c.card);

export const sorted = (a: (string | null)[]): string[] => [...a].sort() as string[];

export const hand = (g: TestGame, p: PlayerId = 'p1') => ids(g, p, 'hand');
export const trash = (g: TestGame, p: PlayerId = 'p1') => ids(g, p, 'trash');
export const chars = (g: TestGame, p: PlayerId = 'p1') => ids(g, p, 'characters');
export const deck = (g: TestGame, p: PlayerId = 'p1') => ids(g, p, 'deck');

/** Is this card on the field (Character area) of that player? */
export const onField = (g: TestGame, p: PlayerId, card: CardId) => chars(g, p).includes(card);

/** Debug: the pending decision and a few legal actions. */
export function dump(g: TestGame): string {
  const d = decision(g);
  return JSON.stringify({ d, legal: g.legal().slice(0, 10) });
}

/** The pending decision must be of this kind (and player); throws a readable error otherwise. */
export function need(g: TestGame, k: string, who?: PlayerId): void {
  const d = decision(g);
  if (d?.kind !== k || (who && d.player !== who)) {
    throw new Error(`Expected ${k}${who ? ` for ${who}` : ''}, got ${dump(g)}`);
  }
}

/** True if the game now waits on a plain Main Phase action of `who`. */
export function atMain(g: TestGame, who: PlayerId = 'p1'): boolean {
  const d = decision(g);
  return d?.kind === 'main' && d.player === who;
}

/** Play `card` from the deciding player's hand, paying with active DON!!; stops at the next effect decision. */
export function playFromHand(g: TestGame, card: CardId, nth = 0): InstanceId {
  const who = g.decider;
  const id = g.find(who, 'hand', card, nth);
  act(g, { type: 'playCard', card: id });
  // Pay the cost if the engine asks which DON!! to rest.
  for (let i = 0; i < 12; i++) {
    const d = decision(g);
    if (!d || d.kind !== 'choose' || d.player !== who || d.purpose !== 'cost') break;
    const pay = g
      .legal()
      .find(
        (a) =>
          a.type === 'pick' &&
          typeof a.choice === 'object' &&
          'from' in a.choice &&
          a.choice.from === 'costActive',
      );
    if (!pay) break;
    g.act(pay);
  }
  return id;
}

/** Offered card ids of the pending choose, sorted. */
export function offered(g: TestGame): string[] {
  return sorted(choices(g).map((i) => queries.card(g.state, i).card));
}

/** Pick one specific card instance and finish the choice. */
export function pickCard(g: TestGame, instance: InstanceId): void {
  act(g, { type: 'pick', choice: instance });
  const d = decision(g);
  if (d?.kind === 'choose' && g.legal().some((a) => a.type === 'done') && choices(g).length === 0) {
    act(g, { type: 'done' });
  }
}

/** Finish a battle after the attack was declared: no block, no counter, decline Life triggers. */
export function endBattle(g: TestGame): void {
  passBlock(g);
  for (let i = 0; i < 10; i++) {
    const k = kind(g);
    if (k === 'counter') act(g, { type: 'endCounter' });
    else if (k === 'trigger') act(g, { type: 'trigger', activate: false });
    else break;
  }
}

/** The active player's Leader attacks `target`, then the battle runs without block or counter. */
export function swing(g: TestGame, attacker: InstanceId, target: InstanceId): void {
  attack(g, attacker, target);
  endBattle(g);
}

/** Active-DON!! count of a player. */
export const activeDon = (g: TestGame, p: PlayerId) => queries.don(g.state, p).active;
export const restedDon = (g: TestGame, p: PlayerId) => queries.don(g.state, p).rested;

/** End the turn of the deciding player and run to the next decision (the opponent's Main Phase). */
export function endTurn(g: TestGame): void {
  act(g, { type: 'endTurn' });
}

export { act, attack, decision, kind, passBlock };

/** Scenery with a given power, cost and no automatic effect that fires in these tests (only [On Play]). */
export const PW = {
  /** OP01-006 Otama: Red, cost 1, 0 power, Counter +2000, {Land of Wano}. [On Play] only. */
  p0: 'OP01-006',
  /** OP07-006 Sterry: Red, cost 1, 1000, Counter +1000, {Goa Kingdom}. [On Play] only. */
  p1000: 'OP07-006',
  /** OP01-077 Perona: Blue, cost 1, 2000, Counter +1000, {Thriller Bark Pirates}. [On Play] only. */
  p2000: 'OP01-077',
  /** EB03-021 Alvida: Blue, cost 4, 2000, Counter +1000, {Cross Guild}. [On Play] only. */
  p2000c4: 'EB03-021',
} as const;

/** p2 (active) attacks with `attacker` at `target`; stops at the Block Step decision of p1. */
export function theyAttack(g: TestGame, attacker: InstanceId, target: InstanceId): void {
  attack(g, attacker, target);
}

/** p1 blocks with `blocker` and the battle runs on without counters. */
export function blockWith(g: TestGame, blocker: InstanceId): void {
  act(g, { type: 'block', blocker });
  for (let i = 0; i < 10; i++) {
    const k = kind(g);
    if (k === 'counter') act(g, { type: 'endCounter' });
    else if (k === 'trigger') act(g, { type: 'trigger', activate: false });
    else break;
  }
}

/** Scenery that shrinks stats (both scripted). */
export const SHRINK = {
  /** ST35-002 Lindbergh: cost 4. [On Play] give up to 1 opponent Character -3000 power this turn. */
  power3000: 'ST35-002',
  /** ST06-008 Hina: cost 3. [On Play] give up to 1 opponent Character -4 cost this turn. */
  cost4: 'ST06-008',
} as const;

/** Baroque Works scenery that is inert in a field (only [On Play] text). */
export const BWI = {
  /** EB05-044 Ms. Father's Day: Black, cost 2, 2000, Counter +2000, {Baroque Works}. [On Play] only. */
  c2: 'EB05-044',
  /** EB01-035 Ms. Monday: Purple, cost 3, 5000, no Counter, {Baroque Works}. [On Play] only. */
  c3: 'EB01-035',
} as const;
