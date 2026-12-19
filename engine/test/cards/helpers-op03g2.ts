/**
 * Constants and helpers for the OP-03 group 2 card tests (OP03-017 to OP03-039). Every card named
 * below is a vanilla, a [Blocker]-only card, or a Leader whose text is inert where a test puts it.
 */
import { expect } from 'vitest';
import type { InstanceId } from '@optcg/engine';
import type { TestGame } from '../fixtures/index.ts';
import { dec, expectDecision, V } from './helpers.ts';
import { EB, EB_LEADER, RED_LEADER, mk } from './helpers-op15g1.ts';

export { mk, EB, EB_LEADER, RED_LEADER, V };
export { canPick, pickable, activate, offeredAb } from './helpers-w3s.ts';
export { damageGame } from './helpers-hancock-rosi.ts';
export { counterGame } from './helpers-a10g4.ts';
export { mode } from './helpers-st1214g2.ts';
export { don } from './helpers.ts';

/** [Portgas.D.Ace] Leader (OP16-001, {Whitebeard Pirates}, 5000, only an [Activate: Main]). */
export const ACE_LEADER = 'OP16-001';
/** A {Whitebeard Pirates} Leader whose type is a list: {The Four Emperors}, {Whitebeard Pirates}. */
export const NEWGATE_LEADER = 'OP02-001';
/** An Event with no effect in these positions (OP03-056, [Main] Draw 2; it is only ever in a hand here). */
export const EVENT = 'OP03-056';
/** [Kawamatsu]: a cost 2 Character with a [Trigger] and no [On Play] (OP01-037). */
export const TRIG_CHAR = 'OP01-037';
/** A Character with a cost of 4 or less and no [Trigger]. */
export const NO_TRIG_CHAR = V.c3;
/** The instance of the nth Character `card` of p2. */
export const opp = (g: TestGame, card: string, nth = 0): InstanceId =>
  g.find('p2', 'characters', card, nth);

/** True once the opponent no longer has a Character `card` (it was K.O.'d or moved). */
export const gone = (g: TestGame, card: string): boolean =>
  g.zone('p2', 'characters').every((c) => c.card !== card);

/** Answer every open order decision with its first legal action (the owner's choice is irrelevant). */
export function settleOrder(g: TestGame): void {
  while (dec(g)?.kind === 'order') g.act(g.legal().find((a) => a.type === 'order')!);
}

/** Expect the game to be back at the Main Phase for the deciding player. */
export const atMain = (g: TestGame): void => {
  expectDecision(g, 'main', 'p1');
};
export { expect };
