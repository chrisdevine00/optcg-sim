/**
 * Shared scenery for the OP-07 independent tests, group 5 (OP07-018, 029, 031, 090, 099).
 * Public API and the frozen fixtures only.
 */
import { project, type CardId, type PlayerId, type ProjectedView } from '@optcg/engine';
import type { TestGame } from '../../fixtures/index.ts';
import { RED, LEAD, side, VAN } from './kit.ts';

export { RED, LEAD, side, VAN };

export const CARD = {
  /** OP07-018 KEEP OUT: Red Event, cost 1, [Counter] +2000 to a {Revolutionary Army} Character; [Trigger] activate Counter. */
  keepOut: 'OP07-018',
  /** OP05-012 Hack: Red, cost 3, 5000, Counter +1000, types Fish-Man / Revolutionary Army. No text. */
  hack: 'OP05-012',
  /** OP07-029 Basil Hawkins: Green, cost 6, 7000, Supernovas / Hawkins Pirates. */
  hawkins: 'OP07-029',
  /** OP07-031 Bartolomeo: Green, cost 3, 4000, Counter +1000, [Blocker], Supernovas / Barto Club. */
  barto: 'OP07-031',
  /** OP07-090 Morgans: Black, cost 2, 2000, Counter +1000, Journalist. */
  morgans: 'OP07-090',
  /** OP07-099 Usopp: Yellow, cost 1, 2000, Counter +2000, Straw Hat Crew / Egghead; [Trigger] +2000 to an {Egghead}. */
  usopp: 'OP07-099',
  /** OP07-108 Vega Force 01: Yellow, cost 4, 6000, Counter +1000, Egghead. No text. */
  vega: 'OP07-108',
  /** OP08-117 Burn Blade: Yellow Event, cost 5, [Main] You may trash 1 Life: K.O. up to 1 opposing Character with cost 7 or less. */
  gatling: 'OP08-117',
  /** ST29-001 Monkey.D.Luffy: Yellow Leader, 5 Life. */
  yellowLuffy: 'ST29-001',
  /** ST29-002 Usopp: Yellow, cost 3, 4000, [On Play] / [When Attacking] rest an opposing Character, cost <= opp Life. */
  usoppRest: 'ST29-002',
  /** OP08-032 Milky: Green, cost 2, 0 power, [Activate: Main] You may rest this Character: (Minks Leader) set 1 DON!! active. */
  milky: 'OP08-032',
  /** OP08-021 Carrot: Green Leader, Minks, 5 Life. */
  carrot: 'OP08-021',
  /** ST02-001 Kid: Green Leader, 5 Life, Kid Pirates / Supernovas. */
  kid: 'ST02-001',
  /** ST03-001 Crocodile: Blue Leader, not Supernovas, not Egghead. */
  croc: 'ST03-001',
  /** OP07-097 Vegapunk: Yellow Leader, Egghead. */
  vegapunk: 'OP07-097',
  /** OP07-001 Dragon: Red Leader, Revolutionary Army, 5 Life. */
  dragon: 'OP07-001',
} as const satisfies Record<string, CardId>;

/** A rested Character spec. */
export const rested = (card: CardId) => ({ card, rested: true }) as unknown as string;

/** The hand of `owner` as `viewer` sees it (`card` is null where the viewer does not know it). */
export function shownHand(g: TestGame, viewer: PlayerId, owner: PlayerId) {
  return project(g.state, viewer).zones[owner].hand;
}

/**
 * What `viewer` knows about each card in `owner`'s hand, in view order: the card id where the view
 * shows it (`card`) or the viewer's `known` map has it under the card's handle, else null.
 */
export function knownHand(g: TestGame, viewer: PlayerId, owner: PlayerId): (CardId | null)[] {
  const v = project(g.state, viewer) as ProjectedView;
  return v.zones[owner].hand.map((c) => c.card ?? v.known[c.handle] ?? null);
}
