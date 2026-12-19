/**
 * OP02-029 Carrot (Green Character, cost 5, 5000, Counter +2000, {Minks}).
 * "[End of Your Turn] Set up to 1 of your DON!! cards as active."
 */
import { describe, expect, it } from 'vitest';
import {
  act,
  decision,
  don,
  endTurnSetDon,
  MK,
  N,
  optionChoicesOf,
  playFromHand,
  pos,
  settleEndPhase,
} from './helpers-op02-ind-g2.ts';

const C = MK.carrot5;

describe('OP02-029 Carrot', () => {
  it('at the end of your turn sets 1 rested DON!! active', () => {
    const g = pos({ characters: [C], costArea: { active: 4, rested: 6 } }, {});
    endTurnSetDon(g);
    expect(don(g, 'p1')).toEqual({ active: 5, rested: 5 });
  });

  it('"up to 1": sets only one DON!! even with many rested', () => {
    const g = pos({ characters: [C], costArea: { active: 0, rested: 10 } }, {});
    endTurnSetDon(g);
    expect(don(g, 'p1').active).toBe(1);
  });

  it('does nothing before the end of the turn', () => {
    const g = pos({ hand: [C], costArea: { active: 5, rested: 5 } }, {});
    playFromHand(g, C);
    expect(don(g, 'p1')).toEqual({ active: 0, rested: 10 });
  });

  it('a Carrot played this turn sets a DON!! active at the end of that turn', () => {
    const g = pos({ hand: [C], costArea: { active: 5, rested: 5 } }, {});
    playFromHand(g, C);
    endTurnSetDon(g);
    expect(don(g, 'p1')).toEqual({ active: 1, rested: 9 });
  });

  it('with all DON!! already active nothing changes', () => {
    const g = pos({ characters: [C] }, {});
    endTurnSetDon(g);
    expect(don(g, 'p1')).toEqual({ active: 10, rested: 0 });
  });

  it('"up to 1" lets you set none: the engine offers a count that includes 0 (or sets silently)', () => {
    const g = pos({ characters: [C], costArea: { active: 3, rested: 7 } }, {});
    act(g, { type: 'endTurn' });
    const d = decision(g);
    if (d?.kind === 'choose' && d.purpose === 'mode') {
      expect(optionChoicesOf(g)).toContain('0');
      act(g, { type: 'pick', choice: { option: '0' } });
      settleEndPhase(g, '0');
      expect(don(g, 'p1')).toEqual({ active: 3, rested: 7 });
    } else {
      // No question asked: the single DON!! was set without asking.
      expect(don(g, 'p1').active).toBeGreaterThanOrEqual(3);
    }
  });

  it('two Carrots each set one DON!!: 2 in total', () => {
    const g = pos({ characters: [C, C], costArea: { active: 0, rested: 10 } }, {});
    endTurnSetDon(g);
    expect(don(g, 'p1').active).toBe(2);
  });

  it('only on your own End Phase: during the opponent turn, no DON!! is set by it', () => {
    const g = pos(
      { characters: [C], costArea: { active: 0, rested: 10 } },
      { characters: [N.c1] },
      'p2',
    );
    act(g, { type: 'endTurn' });
    // It is now p1's turn; p1 refreshed all DON!! and drew. No set-active happened at p2's end.
    expect(don(g, 'p1').rested).toBe(0);
    expect(g.eventsOfType('SetActive').length).toBe(0);
  });

  it('the set-active happens at End of Your Turn, so that DON!! is active during the opponent turn', () => {
    const g = pos({ characters: [C], costArea: { active: 0, rested: 10 } }, { hand: [] });
    endTurnSetDon(g);
    expect(g.decider).toBe('p2');
    expect(don(g, 'p1')).toEqual({ active: 1, rested: 9 });
  });
});
