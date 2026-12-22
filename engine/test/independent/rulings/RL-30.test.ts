/**
 * RL-30 "At the start of the game" order: the CR's order (owner, 2026-12-21, Q-T1).
 * rulings.md RL-30. The order is tested in engine/test/rules/setup.test.ts and
 * engine/test/independent/cards/OP13-079.test.ts. Every engine test for this ruling needs card effects or data that is not
 * available through the public API yet, so each is tracked as a todo.
 */
import { describe, it } from 'vitest';

describe('RL-30: "At the start of the game" order: the chooser first (CR 5-2-1-5-1)', () => {
  it.todo(
    "RL-30: with both Leaders OP13-079 Imu and the chooser going second, the chooser's start-of-game effect resolves first (CR 5-2-1-5-1) (needs M4 effects)",
  );
  it.todo('RL-30: with the chooser going first, the CR and QA-OP13 agree (needs M4 effects)');
});
