/**
 * Review m6b-held, finding H1: `recordBattle` (held wave G1) writes `History.battled` in every game
 * that tracks history (`tracksHistory`: a card reads `koedThisTurn`, `eventsActivatedThisTurn`,
 * `handTrashedThisTurn` or `battledThisTurn`), not only in a game holding a `battledThisTurn`
 * reader. The summary hash reads `hist`, so a game with ST33-004, OP15-002 or OP16-100 and no
 * OP12-020 hashes differently from the same actions on `main`, with ENGINE_VERSION unchanged: its
 * saved records fail `verifyReplay` at the first snapshot after a battle with a Character.
 *
 * Fix round: `recordBattle` now asks `tracksBattles` (a card reads `battledThisTurn`), so the last
 * test is a plain `it`; it fails on the code reviewed. A game holding OP12-020 still records.
 */
import { describe, expect, it } from 'vitest';
import { summaryHash } from '../../../src/index.ts';
import { internals } from '../../../src/testing.ts';
import { endCounter, game, passBlock, PLAIN_BLUE, PLAIN_PURPLE, V } from '../helpers.ts';

function battleWithCharacter(handCard: string, leader: string = PLAIN_PURPLE) {
  const g = game(
    { leader, hand: [handCard] },
    { leader: PLAIN_BLUE, characters: [{ card: V.c1, rested: true }] },
  );
  g.act({ type: 'attack', attacker: g.leader('p1'), target: g.find('p2', 'characters', V.c1) });
  passBlock(g);
  endCounter(g);
  return g;
}

const hist = (g: ReturnType<typeof game>) =>
  (internals(g.state) as unknown as { hist?: { battled?: string[] } }).hist;

describe('H1: History.battled outside a game holding OP12-020', () => {
  it('ST33-004 (handTrashedThisTurn) makes the game track history (precondition)', () => {
    const g = battleWithCharacter('ST33-004');
    expect(hist(g)).toBeDefined();
  });

  it('a game with no history reader records nothing (control)', () => {
    const g = battleWithCharacter(V.c2);
    expect(hist(g)?.battled).toBeUndefined();
  });

  it('the recorded list changes the summary hash (a game holding OP12-020 records it)', () => {
    const g = battleWithCharacter(V.c2, 'OP12-020');
    const s = internals(g.state) as unknown as { hist?: Record<string, unknown> };
    expect(s.hist?.battled).toEqual([g.leader('p1')]);
    const { battled: _b, ...rest } = s.hist!;
    const without = { ...s, hist: rest } as unknown as typeof g.state;
    expect(summaryHash(without)).not.toBe(summaryHash(g.state));
  });

  // No `battled` key unless a card in the game reads `battledThisTurn`, so a game without OP12-020
  // keeps the state and hash it had on `main`. Failed before the fix (H1).
  it('a game whose only history reader is ST33-004 records no battled list', () => {
    const g = battleWithCharacter('ST33-004');
    expect(hist(g)?.battled).toBeUndefined();
  });
});
