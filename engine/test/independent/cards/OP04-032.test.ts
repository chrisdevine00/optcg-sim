/**
 * OP04-032 Baby 5 (Green Character, cost 1, 1000, Counter +2000, <Special>, {Donquixote Pirates}).
 * "[End of Your Turn] You may trash this Character: Set up to 2 of your DON!! cards as active."
 */
import { describe, expect, it } from 'vitest';
import {
  accept,
  act,
  canUse,
  decision,
  decline,
  don,
  kind,
  optionChoicesOf,
  pickOption,
  pos,
  S,
} from './helpers-op04-ind-g2.ts';

const B = 'OP04-032';
const board = (active: number, rested: number, chars: (string | object)[] = [B]) =>
  pos({ characters: chars as string[], costArea: { active, rested } }, {});

/** End p1's turn and take the [End of Your Turn] "you may trash" question. */
function eotAsk(g: ReturnType<typeof board>) {
  act(g, { type: 'endTurn' });
  expect(kind(g)).toBe('optional');
  expect(g.decider).toBe('p1');
}

describe('OP04-032 Baby 5', () => {
  it('"You may": asked at the end of the turn; accepting trashes Baby 5 and sets 2 DON!! active', () => {
    const g = board(5, 5);
    eotAsk(g);
    expect(canUse(g)).toBe(true);
    accept(g);
    pickOption(g, '2');
    expect(don(g, 'p1')).toEqual({ active: 7, rested: 3 });
    expect(g.zone('p1', 'characters')).toHaveLength(0);
    expect(g.zone('p1', 'trash').map((c) => c.card)).toEqual([B]);
  });

  it('declining: Baby 5 stays, DON!! unchanged', () => {
    const g = board(5, 5);
    eotAsk(g);
    decline(g);
    expect(don(g, 'p1')).toEqual({ active: 5, rested: 5 });
    expect(g.zone('p1', 'characters').map((c) => c.card)).toEqual([B]);
  });

  it('"up to 2": setting 1 sets exactly 1', () => {
    const g = board(5, 5);
    eotAsk(g);
    accept(g);
    pickOption(g, '1');
    expect(don(g, 'p1')).toEqual({ active: 6, rested: 4 });
  });

  it('"up to 2": setting 0 still trashes Baby 5 (the cost was paid)', () => {
    const g = board(5, 5);
    eotAsk(g);
    accept(g);
    pickOption(g, '0');
    expect(don(g, 'p1')).toEqual({ active: 5, rested: 5 });
    expect(g.zone('p1', 'trash').map((c) => c.card)).toEqual([B]);
  });

  it('never offers more than 2', () => {
    const g = board(0, 10);
    eotAsk(g);
    accept(g);
    expect(optionChoicesOf(g)).not.toContain('3');
    pickOption(g, '2');
    expect(don(g, 'p1')).toEqual({ active: 2, rested: 8 });
  });

  it('works while Baby 5 is rested (trashing is the cost, not resting)', () => {
    const g = board(5, 5, [{ card: B, rested: true } as unknown as string]);
    eotAsk(g);
    accept(g);
    pickOption(g, '2');
    expect(don(g, 'p1').active).toBe(7);
  });

  it('works the turn it was played (End Phase, not an attack)', () => {
    const g = board(5, 5, [{ card: B, playedThisTurn: true } as unknown as string]);
    eotAsk(g);
    accept(g);
    pickOption(g, '2');
    expect(don(g, 'p1').active).toBe(7);
    expect(g.zone('p1', 'characters')).toHaveLength(0);
  });

  it('only Baby 5 is trashed, other Characters stay', () => {
    const g = board(5, 5, [B, S.c3]);
    eotAsk(g);
    accept(g);
    pickOption(g, '2');
    expect(g.zone('p1', 'characters').map((c) => c.card)).toEqual([S.c3]);
  });

  it('nothing is asked in the Main Phase', () => {
    const g = board(5, 5);
    expect(decision(g)?.kind).toBe('main');
  });
});
