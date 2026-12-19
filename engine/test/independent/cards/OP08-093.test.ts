/**
 * OP08-093 X.Drake (Black Character, cost 4, 6000, no Counter, <Slash>).
 * "[DON!! x1] This Character gains +2 cost."
 * RL-13: [DON!! xX] is a state check on both turns (checked on the opponent's turn too).
 */
import { describe, expect, it } from 'vitest';
import { act, play } from '../helpers.ts';
import {
  chars,
  choose,
  drive,
  kind,
  mine,
  offeredCards,
  theirs,
  V,
} from './helpers-op08-ind-g4.ts';

const DRAKE = 'OP08-093';
const OPERA = 'OP08-102';

describe('OP08-093 X.Drake: [DON!! x1] +2 cost', () => {
  it('no DON!! given: printed cost 4', () => {
    const g = mine({ characters: [DRAKE] });
    expect(g.card(g.find('p1', 'characters', DRAKE)).cost).toBe(4);
  });

  it('1 DON!! given: cost 6', () => {
    const g = mine({ characters: [{ card: DRAKE, don: 1 }] });
    expect(g.card(g.find('p1', 'characters', DRAKE)).cost).toBe(6);
  });

  it('2 DON!! given: still +2 (x1 means at least 1), cost 6', () => {
    const g = mine({ characters: [{ card: DRAKE, don: 2 }] });
    expect(g.card(g.find('p1', 'characters', DRAKE)).cost).toBe(6);
  });

  it('giving it a DON!! during the Main Phase raises the cost to 6 at once', () => {
    const g = mine({ characters: [DRAKE] });
    const id = g.find('p1', 'characters', DRAKE);
    act(g, { type: 'giveDon', target: id });
    expect(g.card(id).cost).toBe(6);
  });

  it('the bonus is a state check on the opponent’s turn too: still cost 6 then', () => {
    const g = theirs({ characters: [{ card: DRAKE, don: 1 }] });
    expect(g.card(g.find('p1', 'characters', DRAKE)).cost).toBe(6);
  });

  it('it is a cost bonus, not power: power is 6000 on the opponent’s turn with DON!! given', () => {
    const g = theirs({ characters: [{ card: DRAKE, don: 1 }] });
    expect(g.power(g.find('p1', 'characters', DRAKE))).toBe(6000);
  });

  it('matters to cost-limited removal: with DON!! the opponent’s Drake (cost 6) is out of range of a cost ≤4 K.O.', () => {
    // OP08-102 Charlotte Opera K.O.s a Character with cost <= my Life (4 Life here).
    const plain = mine({ hand: [OPERA, V.c1] }, { characters: [DRAKE] });
    play(plain, plain.find('p1', 'hand', OPERA));
    act(plain, { type: 'optional', accept: true });
    expect(kind(plain)).toBe('choose');
    expect(offeredCards(plain)).toEqual([V.c1]);
  });

  it('...and the same Drake with a DON!! given is not offered to that K.O. (cost 6 > 4)', () => {
    const g = mine({ hand: [OPERA, V.c1] }, { characters: [{ card: DRAKE, don: 1 }] });
    play(g, g.find('p1', 'hand', OPERA));
    act(g, { type: 'optional', accept: true });
    drive(g, 'p1', { want: [] });
    expect(chars(g, 'p2')).toEqual([DRAKE]);
    void choose;
  });
});
