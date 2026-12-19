/**
 * Helpers for the OP-03 independent tests, group 4 (OP03-070 .. OP03-098). Public API, frozen
 * fixtures and the shared helpers only. Scenery stats are noted next to each constant.
 */
import type { CardId, InstanceId, PlayerId } from '@optcg/engine';
import type { TestGame } from '../../fixtures/index.ts';
import { act, attack, decision, fill, passBlock, takeDamage } from '../helpers.ts';

export * from './helpers-op08-ind-g4.ts';

/** Leaders as scenery. */
export const LD3 = {
  /** OP03-058 Iceburg: Purple, 5000, 5 Life, {Galley-La Company}{Water Seven}. Cannot attack. */
  iceburg: 'OP03-058',
  /** OP18-021 Franky: Green/Purple, 5000, 4 Life, {Water Seven}. Not named [Iceburg]. */
  franky: 'OP18-021',
  /** ST04-001 Kaido: Purple, 5000, 5 Life, {Animal Kingdom Pirates}. Not Water Seven, not CP. */
  kaido: 'ST04-001',
  /** OP07-079 Rob Lucci: Black, 5000, 5 Life, {CP0}. Only a [When Attacking]. A "CP" leader. */
  cp0: 'OP07-079',
  /** OP18-079 Spandam: Black/Yellow, 5000, 4 Life, {CP9}. Only an [Activate: Main]. */
  cp9: 'OP18-079',
  /** ST06-001 Sakazuki: Black, 5000, 5 Life, {Navy}. Only an [Activate: Main]. */
  navy: 'ST06-001',
  /** ST01-001 Monkey.D.Luffy: Red, 5000, 5 Life. Only an [Activate: Main]. */
  luffy: 'ST01-001',
} as const;

/** Scenery Characters with the stats tests rely on. */
export const SC3 = {
  /** OP03-082 Kumadori: Black, cost 4, 6000, Counter +1000, {CP9}, no text. */
  kumadori4: 'OP03-082',
  /** OP03-084 Jerry: Black, cost 2, 4000, Counter +1000, {CP6}, no text. */
  jerry2: 'OP03-084',
  /** OP03-085 Jabra: Black, cost 5, 7000, Counter +1000, {CP9}, no text. */
  jabra5: 'OP03-085',
  /** OP03-087 Nero: Black, cost 3, 5000, Counter +1000, {CP9}, no text. */
  nero3: 'OP03-087',
  /** EB03-040 Kalifa: Black, cost 5, 6000, Counter +2000, {CP9}, no text. */
  kalifa5: 'EB03-040',
  /** OP07-089 Maha: Black, cost 6, 8000, Counter +1000, {CP0}, no text. */
  maha6: 'OP07-089',
  /** ST06-003 Jango: Black, cost 1, 3000, Counter +1000, {Navy}, no text. */
  jango1: 'ST06-003',
  /** ST06-009 Fullbody: Black, cost 2, 4000, Counter +1000, {Navy}, no text. */
  fullbody2: 'ST06-009',
  /** OP02-116 Yamakaji: Black, cost 3, 5000, Counter +1000, {Navy}, no text. */
  yamakaji3: 'OP02-116',
  /** ST06-011 Momonga: Black, cost 4, 6000, Counter +1000, {Navy}, no text. */
  momonga4: 'ST06-011',
  /** OP04-087 Trafalgar Law: Black, cost 5, 7000, Counter +1000, <Slash>, not CP, not Navy. */
  law5: 'OP04-087',
  /** OP02-080 Dobon: Purple, cost 2, 4000, Counter +1000. */
  dobon2: 'OP02-080',
  /** OP02-077 Solitaire: Purple, cost 3, 5000, Counter +1000. */
  solitaire3: 'OP02-077',
  /** OP01-103 Scratchmen Apoo: Purple, cost 4, 6000, Counter +1000. */
  apoo4: 'OP01-103',
  /** OP01-107 Babanuki: Purple, cost 5, 7000, Counter +1000. */
  babanuki5: 'OP01-107',
  /** OP01-110 Fukurokuju: Purple, cost 6, 8000, Counter +1000. */
  fukurokuju6: 'OP01-110',
  /** ST05-007 Gordon: Purple, cost 1, 3000, Counter +1000. */
  gordon1: 'ST05-007',
} as const;

/** Stages as opponent scenery. */
export const STG = {
  /** OP03-020 Striker: Red Stage, cost 1. Only an [Activate: Main]. */
  striker1: 'OP03-020',
  /** EB02-009 Thousand Sunny: Red Stage, cost 2. Only an [Activate: Main]. */
  sunny2: 'EB02-009',
  /** OP05-040 Birdcage: Green Stage, cost 5 (a Stage above cost 3). */
  birdcage5: 'OP05-040',
} as const;

/** An attack that nobody defends: the attacker hits `target`, no block, no Counter. */
export function strike(g: TestGame, attacker: InstanceId, target: InstanceId): void {
  attack(g, attacker, target);
  passBlock(g);
  if (decision(g)?.kind === 'counter') act(g, { type: 'endCounter' });
  takeDamage(g);
}

/** The first 10 cards of a deck: `top` first, then 15 vanilla fillers (so a deck never runs dry). */
export function deckOf(top: CardId[], filler: CardId = 'ST05-007'): CardId[] {
  return [...top, ...fill(filler, 15)];
}

export const cardsOf = (g: TestGame, player: PlayerId, zone: Parameters<TestGame['zone']>[1]) =>
  g.zone(player, zone).map((c) => c.card);
