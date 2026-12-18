/**
 * Helpers for the OP-08 group-2 independent tests (OP08-014 .. OP08-046). Public API, frozen fixtures
 * and the shared kits only. Scenery stats are noted next to each constant; tests repeat the ones
 * they rely on.
 */
import type { CardId, InstanceId, PlayerId } from '@optcg/engine';
import type { TestGame } from '../../fixtures/index.ts';
import { attack, decision, endTurn, noDefence } from '../helpers.ts';

export {
  checkLook,
  chars,
  chooseCards,
  deck,
  hand,
  mine,
  playCard,
  tail,
  theirs,
  trash,
  minus,
} from './m4b/kit-a.ts';
export {
  CH,
  drive,
  F,
  mainEvent,
  throughOpponentTurn,
  finishEmpty,
  counterEvent,
  canCounter,
  hitAndTrigger,
} from './m4b/kit-b.ts';
export {
  accept,
  activate,
  canActivate,
  choiceCards,
  choices,
  choose,
  chooseNone,
  decline,
  decider,
  kind,
  offered,
  optionChoices,
  reachablePickSets,
  settleYes,
  skipUnusable,
  hasEvent,
  myTurn,
  donOf,
  side,
  donChoices,
  theirTurn,
} from './kit.ts';
export {
  act,
  attack,
  blockers,
  canAttack,
  endTurn,
  noDefence,
  passBlock,
  passCounter,
  play,
  decision,
  takeDamage,
} from '../helpers.ts';

/** Leaders (each has only an [Activate: Main] or a passive that does nothing in these positions). */
export const LD = {
  /** OP08-021 Carrot: Green, 5000, 5 Life, type Minks. [Activate: Main] only. */
  minks: 'OP08-021',
  /** OP08-001 Tony Tony.Chopper: Green/Red, 5000, 4 Life, types Animal / Straw Hat Crew / Drum Kingdom. [Activate: Main] only. */
  chopper: 'OP08-001',
  /** ST02-001 Eustass"Captain"Kid: Green, 5000, 5 Life, type Kid Pirates. Not Minks. */
  kid: 'ST02-001',
  /** OP14-041 Boa Hancock: Blue/Yellow, 5000, 4 Life, types Kuja Pirates / Seven Warlords. */
  kuja: 'OP14-041',
  /** ST01-001 Monkey.D.Luffy: Red, 5000, 5 Life. Neutral opponent Leader. */
  luffy: 'ST01-001',
} as const;

/** Vanilla scenery with the types the group-2 cards care about. */
export const V = {
  /** OP08-027 Tristan: Green, cost 1, 3000, +1000, Minks. */
  tristan: 'OP08-027',
  /** OP08-035 BB: Green, cost 2, 4000, +1000, Minks. */
  bb: 'OP08-035',
  /** ST07-014 Pekoms: Yellow, cost 3, 5000, +1000, Minks / Big Mom Pirates. A second card named [Pekoms]. */
  pekomsY: 'ST07-014',
  /** OP12-032 Nekomamushi: Green, cost 6, 7000, +2000, Land of Wano / Minks / The Akazaya Nine. */
  nekoY: 'OP12-032',
  /** OP08-022 Inuarashi: Green, cost 5, 6000, +1000, Minks (its [On Play] only fires when played). */
  inuarashi: 'OP08-022',
  /** OP08-030 Pedro: Green, cost 4, 5000, +1000, [Blocker], Minks. */
  pedro: 'OP08-030',
  /** OP08-009 Maria Onion Bear: Red, cost 3, 5000, +1000, Drum Kingdom. */
  maria: 'OP08-009',
  /** ST21-008 Tony Tony.Chopper: Red, cost 4, 6000, +1000, Animal / Straw Hat Crew (a [Tony Tony.Chopper], not Drum Kingdom). */
  chopper: 'ST21-008',
  /** OP03-007 Namule: Red, cost 3, 5000, +1000, Fish-Man / Whitebeard Pirates. */
  namule: 'OP03-007',
  /** OP03-006 Speed Jil: Red, cost 4, 6000, +1000, Whitebeard Pirates. */
  jil: 'OP03-006',
  /** EB01-005 Doma: Red, cost 1, 3000, +1000, Whitebeard Pirates Allies (a type INCLUDING "Whitebeard Pirates"). */
  doma: 'EB01-005',
  /** OP09-049 Jozu: Blue, cost 4, 6000, +1000, Whitebeard Pirates. */
  jozu: 'OP09-049',
} as const;

/** Events used as effect sources. */
export const EVT = {
  /** OP06-019 Blue Dragon Seal Water Stream: Red Event, cost 3. [Main] K.O. up to 1 of your opponent's Characters with 5000 power or less. */
  koPower5: 'OP06-019',
  /** OP02-067 Arabesque Brick Fist: Blue Event, cost 2. [Main] Return up to 1 Character with a cost of 4 or less to the owner's hand. */
  bounce4: 'OP02-067',
} as const;

export const restedChar = (g: TestGame, player: PlayerId, card: CardId, nth = 0): boolean =>
  g.card(g.find(player, 'characters', card, nth)).rested;

export const inst = (
  g: TestGame,
  player: PlayerId,
  zone: Parameters<TestGame['zone']>[1],
  card: CardId,
  nth = 0,
): InstanceId => g.find(player, zone, card, nth);

/** The attacker declares an attack on the opponent's Leader. Stops at the first decision (an effect or the Block Step). */
export function attackLeader(g: TestGame, attacker: InstanceId): void {
  attack(g, attacker, g.leader(g.decider === 'p1' ? 'p2' : 'p1'));
}

/** If the Block Step is pending, nobody blocks or counters. */
export function finishBattle(g: TestGame): void {
  if (decision(g)?.kind === 'block' || decision(g)?.kind === 'counter') noDefence(g);
}

/** End the turn and read the next Refresh: `endTurn` then the Main Phase of the other player. */
export function toOpponentMain(g: TestGame): void {
  endTurn(g);
}

export const countOf = (
  g: TestGame,
  player: PlayerId,
  zone: Parameters<TestGame['zone']>[1],
): number => g.zone(player, zone).length;
