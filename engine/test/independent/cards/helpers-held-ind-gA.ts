/**
 * Helpers for the held-cards independent tests, group A (Task 16). Public API, frozen fixtures and
 * the earlier kits only. Scenery stats are noted next to each constant.
 */
import { act, decision } from './helpers-st37-38.ts';

export * from './helpers-st37-38.ts';
export { attackTargets } from '../helpers.ts';

/** Leaders used as scenery. */
export const HL = {
  /** OP07-079 Rob Lucci: Black, 5000, 5 Life, {CP0}. [When Attacking] only. */
  cp0: 'OP07-079',
  /** OP03-076 Rob Lucci: Black, 5000, 5 Life, {CP9}. Reacts only to the opponent's Event. */
  cp9: 'OP03-076',
  /** OP12-041 Sanji: Blue/Purple, 5000, 5 Life, {Straw Hat Crew}/{The Vinsmoke Family}. [Activate: Main] only. */
  vinsmoke: 'OP12-041',
  /** OP11-021 Jinbe: Green, 5000, 5 Life, {Fish-Man}/{Straw Hat Crew}. [End of Your Turn] only. */
  fishMan: 'OP11-021',
  /** OP11-022 Shirahoshi: Green/Yellow, 5000, 5 Life, {Merfolk}/{Fish-Man Island}. Cannot attack. */
  merfolk: 'OP11-022',
  /** OP02-001 Edward.Newgate: Red, 6000, 6 Life, {The Four Emperors}/{Whitebeard Pirates}. [End of Your Turn] only. */
  newgate: 'OP02-001',
  /** OP13-079 Imu: Black, 5000, 4 Life (card under test elsewhere in this file set). */
  imu: 'OP13-079',
} as const;

/** Black vanilla Characters (no effect, no [Trigger]) for decks. */
export const BLACK_DECK_CARDS = [
  'OP05-083', // Sterry, cost 2
  'OP13-085', // Saint Jalmac, cost 2, {Celestial Dragons}
  'OP14-095', // Mr.9, cost 5
  'ST38-014', // Mr.9, cost 4
  'OP09-094', // Peachbeard, cost 3
  'EB01-041', // Crocus, cost 6
  'OP13-088', // Terry Gilteo, cost 5
  'OP13-090', // Hack, cost 6
  'OP12-082', // Issho, cost 8
  'OP12-083', // Inazuma, cost 5
  'OP12-088', // Bastille, cost 6
  'OP12-092', // Mizerka, cost 6
] as const;

/** Answer a "choose how to pay / which mode" decision with the named option whose label matches. */
export function pickMode(g: Parameters<typeof act>[0], label: RegExp): void {
  const o = decision(g)?.options?.find((x) => label.test(x.label));
  if (!o) throw new Error(`No option matching ${label}: ${JSON.stringify(decision(g)?.options)}`);
  act(g, { type: 'pick', choice: { option: o.id } });
}

/** Labels of the named options of the pending decision. */
export const modeLabels = (g: Parameters<typeof act>[0]): string[] =>
  (decision(g)?.options ?? []).map((o) => o.label);
