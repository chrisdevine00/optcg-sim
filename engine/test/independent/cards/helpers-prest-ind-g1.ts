/**
 * Shared scenery for the P-rest group 1 independent tests. Public API, frozen fixtures and the
 * shared kits only. Stats are noted next to each id.
 */
import type { PlayerId } from '@optcg/engine';
import type { TestGame } from '../../fixtures/index.ts';
import { act, attack, decision, passBlock } from '../helpers.ts';
import { kind } from './helpers-st37-38.ts';
import { lightning } from './op18/kit-c.ts';

export * from './helpers-st37-38.ts';
export { lightning };

/** Leaders used as scenery. */
export const LD2 = {
  /** OP09-042 Buggy: Blue, 5000, 5 Life, {The Four Emperors}/{Cross Guild}. Only an [Activate: Main]. */
  buggy: 'OP09-042',
  /** OP07-001 Monkey.D.Dragon: Red, 5000, {Revolutionary Army}. Only an [Activate: Main]. */
  dragon: 'OP07-001',
  /** ST03-001 Crocodile: Blue, 5000, {Baroque Works}/{The Seven Warlords of the Sea}. [Activate: Main] only. */
  croc: 'ST03-001',
  /** OP03-040 Nami: Blue, 5000, {East Blue}. */
  nami: 'OP03-040',
  /** OP01-001 Roronoa Zoro: Red, 5000, 5 Life, attribute Slash. */
  slashLeader: 'OP01-001',
} as const;

/** Characters and Stages used as scenery. */
export const SC2 = {
  /** OP09-038 Rob Lucci: Green, cost 4, 6000, Counter +1000, {CP9}/{ODYSSEY}, vanilla. */
  odyssey: 'OP09-038',
  /** OP15-089 Franky: Black, cost 5, 6000, Counter +2000, {Straw Hat Crew}, vanilla. */
  shc5: 'OP15-089',
  /** OP02-028 Usopp: Green, cost 3, 5000, Counter +1000, {FILM}/{Straw Hat Crew}, vanilla. */
  shc3: 'OP02-028',
  /** OP04-087 Trafalgar Law: Black, cost 5, 7000, {Heart Pirates}/{Dressrosa}, vanilla. */
  heart5: 'OP04-087',
  /** OP07-047 Trafalgar Law: Blue, cost 4, 4000, {Heart Pirates}; only an [Activate: Main]. */
  heart4: 'OP07-047',
  /** OP05-069 Trafalgar Law: Purple, cost 3, 5000, {Heart Pirates}; only a [When Attacking]. */
  heart3: 'OP05-069',
  /** OP12-049 Buggy: Blue, cost 6, 7000, {The Four Emperors}/{Cross Guild}, vanilla. */
  cg6: 'OP12-049',
  /** OP09-055 Mr.1(Daz.Bonez): Blue, cost 5, 7000, {Former Baroque Works}/{Cross Guild}, vanilla. */
  cg5: 'OP09-055',
  /** OP12-055 Mohji & Cabaji: Blue, cost 5, 6000, {Cross Guild}, vanilla. */
  cg5b: 'OP12-055',
  /** EB03-021 Alvida: Blue, cost 4, 2000, {Cross Guild}; [On Play] needs a trash. */
  cg4: 'EB03-021',
  /** OP09-054 Richie: Blue, cost 2, 2000, {Animal}/{Cross Guild}, [Blocker]. */
  cg2: 'OP09-054',
  /** OP02-060 Mohji: Blue, cost 1, 3000, {Buggy Pirates}, vanilla. */
  blueVan: 'OP02-060',
  /** OP13-078 Oro Jackson: Purple Stage, cost 1, only a [Once Per Turn] reaction to Roger Pirates. */
  purpleStage: 'OP13-078',
  /** OP05-021 Revolutionary Army HQ: Red Stage, cost 1, [Activate: Main] only. */
  redStage: 'OP05-021',
  /** ST01-007 Nami: Red, cost 1, 1000, {Straw Hat Crew}; [Activate: Main] only. */
  namiChar: 'ST01-007',
  /** OP18-075 Thousand Sunny: Purple Stage, cost 5; [Activate: Main] DON!! -2, rest this Stage. */
  sunnyStage: 'OP18-075',
  /** OP16-078 Marineford: Purple Stage, cost 1, {Navy}; [Activate: Main] DON!! -1. */
  marineStage: 'OP16-078',
} as const;

/** Active player's `attacker` swings at `who`'s Leader; no block, no counter; Life triggers declined. */
export function swingNoDefence(g: TestGame, attacker: string, who: PlayerId = 'p2'): void {
  attack(g, attacker, g.leader(who));
  passBlock(g);
  for (let i = 0; i < 12; i++) {
    const k = kind(g);
    if (k === 'counter') act(g, { type: 'endCounter' });
    else if (k === 'trigger') act(g, { type: 'trigger', activate: false });
    else break;
  }
}

/** Card ids of every attacker the active player may declare now, sorted. */
export function attackerCards(g: TestGame): string[] {
  const ids = g
    .legal()
    .flatMap((a) => (a.type === 'attack' ? [a.attacker] : []))
    .filter((v, i, all) => all.indexOf(v) === i);
  return ids.map((i) => g.card(i).card as string).sort();
}

/** The pending decision's kind and owner, for readable failures. */
export function pending(g: TestGame): string {
  const d = decision(g);
  return d ? `${d.kind}/${d.player}` : 'none';
}

/** Decline Life [Trigger]s and pass counters until a Main Phase (or another effect decision) is reached. */
export function finish(g: TestGame): void {
  for (let i = 0; i < 12; i++) {
    const k = kind(g);
    if (k === 'counter') act(g, { type: 'endCounter' });
    else if (k === 'trigger') act(g, { type: 'trigger', activate: false });
    else break;
  }
}
