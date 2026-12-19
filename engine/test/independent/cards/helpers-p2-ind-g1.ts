/**
 * Shared scenery for the block 2 promo independent tests, group 1 (P-042 .. P-076, 15 cards).
 * Public API, frozen fixtures and the shared kits only. Each helper answers one kind of decision.
 */
import type { PlayerId } from '@optcg/engine';
import type { TestGame } from '../../fixtures/index.ts';
import { accept, act, decision, kind } from './helpers-eb01-ind-g1.ts';

export * from './helpers-eb01-ind-g1.ts';

/** Extra scenery with the stats a test relies on. */
export const SC = {
  /** OP01-012 Sai: Red, cost 2, 4000, Counter +1000, attribute Slash. */
  slash2: 'OP01-012',
  /** OP12-005 Shiki: Red, cost 8, 10000, Counter +1000, attribute Slash, vanilla. */
  slash8: 'OP12-005',
  /** OP02-020 LittleOars Jr.: Red, cost 7, 9000, Counter +1000, attribute Strike, vanilla. */
  strike7: 'OP02-020',
  /** OP01-018 Hajrudin: Red, cost 4, 6000, attribute Strike, vanilla. */
  strike4: 'OP01-018',
  /** OP02-097 Zeff-like Navy vanilla: Black, cost 1, 3000, type Navy, vanilla. */
  navy1: 'OP02-097',
  /** OP02-116: Black, cost 3, 5000, type Navy, vanilla. */
  navy3: 'OP02-116',
  /** ST05-007 Gordon: Purple, cost 1, type FILM only (not Navy), vanilla. */
  plain: 'ST05-007',
} as const;

/** Say yes if the engine asks an `optional` now; no-op otherwise. */
export function acceptIfOptional(g: TestGame): boolean {
  if (kind(g) === 'optional') {
    accept(g);
    return true;
  }
  return false;
}

/** Decline an `optional` if pending. */
export function declineIfOptional(g: TestGame): boolean {
  if (kind(g) === 'optional') {
    act(g, { type: 'optional', accept: false });
    return true;
  }
  return false;
}

/** The player who owes the pending decision. */
export const who = (g: TestGame): PlayerId | null => decision(g)?.player ?? null;
