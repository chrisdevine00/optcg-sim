/** Helpers for the OP-05 group 3 card tests (OP05-058 to OP05-087). */
export {
  accept,
  addMost,
  payDon,
  BLUE,
  dec,
  decline,
  don,
  expectDecision,
  game,
  hand,
  none,
  option,
  pick,
  play,
  PLAIN_BLUE,
  PLAIN_PURPLE,
  PURPLE,
  times,
  trash,
  V,
} from './helpers.ts';
export {
  activate,
  attackLeader,
  boost,
  finishBattle,
  mk,
  offeredAb,
  OPP,
  p2Attacks,
  plant,
  rested,
} from './helpers-a09g1.ts';
export { canPick, pickable } from './helpers-w3s.ts';
export { canBlockWith, orderAll } from './helpers-op15g2.ts';
export { damageWithP2 } from './helpers-rgl-penel.ts';

/** `n` active DON!! in the cost area. */
export const ca = (n: number) => ({ active: n, rested: 0 });
export { damageWith } from './triggers.ts';
export { returnNow } from './helpers-w5c1.ts';
