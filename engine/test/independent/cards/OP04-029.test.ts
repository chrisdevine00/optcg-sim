/**
 * OP04-029 Dellinger (Green Character, cost 3, 4000, Counter +1000, <Strike>, {Donquixote Pirates}).
 * "[End of Your Turn] Set up to 1 of your DON!! cards as active."
 */
import { describe, expect, it } from 'vitest';
import {
  act,
  at,
  decision,
  don,
  endTurnSetDon,
  kind,
  optionChoicesOf,
  orderAll,
  pickOption,
  pos,
  S,
} from './helpers-op04-ind-g2.ts';

const D = 'OP04-029';
const board = (active: number, rested: number, chars: (string | object)[] = [D]) =>
  pos({ characters: chars as string[], costArea: { active, rested } }, {});

describe('OP04-029 Dellinger', () => {
  it('sets 1 rested DON!! active at the end of your turn', () => {
    const g = board(5, 5);
    endTurnSetDon(g, '1');
    expect(don(g, 'p1')).toEqual({ active: 6, rested: 4 });
  });

  it('"up to 1": may set 0', () => {
    const g = board(5, 5);
    endTurnSetDon(g, '0');
    expect(don(g, 'p1')).toEqual({ active: 5, rested: 5 });
  });

  it('sets only 1 even when many DON!! are rested (never 2)', () => {
    const g = board(0, 10);
    act(g, { type: 'endTurn' });
    expect(optionChoicesOf(g)).not.toContain('2');
    pickOption(g, '1');
    expect(don(g, 'p1')).toEqual({ active: 1, rested: 9 });
  });

  it('with no rested DON!! nothing changes', () => {
    const g = board(10, 0);
    endTurnSetDon(g, '1');
    expect(don(g, 'p1')).toEqual({ active: 10, rested: 0 });
  });

  it('is set at the End Phase, not before (still rested during the Main Phase)', () => {
    const g = board(5, 5);
    expect(don(g, 'p1')).toEqual({ active: 5, rested: 5 });
    expect(kind(g)).toBe('main');
  });

  it('two Dellingers each set 1 DON!!', () => {
    const g = board(4, 6, [D, D]);
    act(g, { type: 'endTurn' });
    if (decision(g)?.kind === 'order') orderAll(g);
    pickOption(g, '1');
    if (decision(g)?.kind === 'order') orderAll(g);
    if (decision(g)?.kind === 'choose' && decision(g)?.player === 'p1') pickOption(g, '1');
    expect(don(g, 'p1')).toEqual({ active: 6, rested: 4 });
  });

  it('Q&A: DON!! already given to a Character cannot be set active by this effect', () => {
    const g = pos(
      { characters: [D, { card: S.c3, don: 3 }], costArea: { active: 5, rested: 0 } },
      {},
    );
    endTurnSetDon(g, '1');
    expect(don(g, 'p1').active).toBe(5);
    expect(g.card(at(g, 'p1', 'characters', S.c3)).don).toBe(3);
  });

  it('does not fire from the hand: Dellinger in hand sets nothing', () => {
    const g = pos({ hand: [D], costArea: { active: 5, rested: 5 } }, {});
    endTurnSetDon(g, '1');
    expect(don(g, 'p1')).toEqual({ active: 5, rested: 5 });
  });
});
