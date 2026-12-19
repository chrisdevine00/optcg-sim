/**
 * OP02-120 Uta (Character, cost 8, 8000, no Counter, {FILM}, <Special>).
 * "[On Play] DON!! -2 (You may return the specified number of DON!! cards from your field to your
 *  DON!! deck.): Your Leader and all of your Characters gain +1000 power until the start of your
 *  next turn."
 * Scenery: vanilla Characters OP01-023 (V.c3, 5000), OP02-060 Mohji (V.c1, cost 1, 3000), and the
 * default Leader ST07-001 (5000).
 */
import { describe, expect, it } from 'vitest';
import {
  attackLeader,
  C,
  chars,
  donOf,
  donOnField,
  endTurn,
  mine,
  play,
  power,
  returnDon,
  V,
} from './helpers-op02-ind-g5.ts';

const U = C.uta;
const game = (p1: object = {}, p2: object = {}) => mine({ hand: [U], ...p1 }, p2);

describe('OP02-120 Uta: [On Play] DON!! -2: Leader and all Characters +1000 until your next turn', () => {
  it('paying DON!! -2: the Leader (6000), Uta (9000) and another Character (6000) gain +1000', () => {
    const g = game({ characters: [V.c3] });
    play(g, g.find('p1', 'hand', U));
    returnDon(g, 'costRested');
    expect(g.power(g.leader('p1'))).toBe(6000);
    expect(g.power(g.find('p1', 'characters', U))).toBe(9000);
    expect(g.power(g.find('p1', 'characters', V.c3))).toBe(6000);
  });

  it('2 DON!! really leave the field: 10 on the field before, 8 after', () => {
    const g = game();
    play(g, g.find('p1', 'hand', U));
    expect(donOnField(g, 'p1')).toBe(10);
    returnDon(g, 'costRested');
    expect(donOnField(g, 'p1')).toBe(8);
  });

  it('"You may": declining the DON!! -2 changes nothing (Leader 5000, Uta 8000, DON!! kept)', () => {
    const g = game({ characters: [V.c3] });
    play(g, g.find('p1', 'hand', U));
    returnDon(g, 'costRested', false);
    expect(g.power(g.leader('p1'))).toBe(5000);
    expect(g.power(g.find('p1', 'characters', U))).toBe(8000);
    expect(g.power(g.find('p1', 'characters', V.c3))).toBe(5000);
    expect(donOnField(g, 'p1')).toBe(10);
  });

  it("the opponent's Leader and Characters get nothing", () => {
    const g = game({}, { characters: [V.c3] });
    play(g, g.find('p1', 'hand', U));
    returnDon(g, 'costRested');
    expect(g.power(g.leader('p2'))).toBe(5000);
    expect(g.power(g.find('p2', 'characters', V.c3))).toBe(5000);
  });

  it("it lasts until the start of your next turn: still +1000 on the opponent's turn, gone on yours", () => {
    const g = game({ characters: [V.c3] });
    play(g, g.find('p1', 'hand', U));
    returnDon(g, 'costRested');
    endTurn(g);
    expect(g.power(g.leader('p1'))).toBe(6000);
    expect(g.power(g.find('p1', 'characters', V.c3))).toBe(6000);
    endTurn(g);
    expect(g.power(g.leader('p1'))).toBe(5000);
    expect(g.power(g.find('p1', 'characters', V.c3))).toBe(5000);
  });

  it('a Character played after the effect resolved does not get the bonus (Mohji stays 3000)', () => {
    const g = game({ hand: [U, V.c1] });
    play(g, g.find('p1', 'hand', U));
    returnDon(g, 'costRested');
    play(g, g.find('p1', 'hand', V.c1));
    expect(g.power(g.find('p1', 'characters', V.c1))).toBe(3000);
  });

  it('the Leader attacks as a 6000 this turn', () => {
    const g = game();
    play(g, g.find('p1', 'hand', U));
    returnDon(g, 'costRested');
    attackLeader(g, g.leader('p1'));
    expect(power(g, g.leader('p1'))).toBe(6000);
  });

  it('with the DON!! returned from the active ones it works the same (Leader 6000)', () => {
    const g = game({ characters: [{ card: V.c3, don: 1 }] });
    play(g, g.find('p1', 'hand', U));
    returnDon(g, 'costActive');
    expect(g.power(g.leader('p1'))).toBe(6000);
    expect(donOf(g, 'p1').active + donOf(g, 'p1').rested + donOf(g, 'p1').given).toBe(8);
  });

  it('it is a cost 8 Character: with only 7 active DON!! it cannot be played', () => {
    const g = game({ characters: [{ card: V.c3, don: 3 }] });
    expect(g.legal().some((a) => a.type === 'playCard')).toBe(false);
    expect(chars(g)).toEqual([V.c3]);
  });

  it('"all of your Characters": a rested Character gets +1000 too', () => {
    const g = game({ characters: [{ card: V.c3, rested: true }] });
    play(g, g.find('p1', 'hand', U));
    returnDon(g, 'costRested');
    expect(g.power(g.find('p1', 'characters', V.c3))).toBe(6000);
  });
});
