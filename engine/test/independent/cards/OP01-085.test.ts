/**
 * OP01-085 Mr.3(Galdino) (Blue Character, cost 2, 3000, Counter +1000, {Baroque Works}).
 * Card text: "[On Play] If your Leader has the "Baroque Works" type, select up to 1 of your opponent's
 * Characters with a cost of 4 or less. The selected Character cannot attack until the end of your
 * opponent's next turn."
 */
import { describe, expect, it } from 'vitest';
import { canAttack, endTurn } from '../helpers.ts';
import {
  at,
  atMain,
  C4,
  choose,
  chooseNone,
  kind,
  L4,
  offered,
  playFromHand,
  pos,
  VN,
} from './helpers-op01-ind-g4.ts';

const U = C4.mr3;

function game(leader: string, p2chars: string[] = [VN.c4, VN.c5]) {
  const g = pos({ leader, hand: [U], characters: [VN.c1] }, { characters: p2chars });
  playFromHand(g, U);
  return g;
}

describe('OP01-085 Mr.3(Galdino)', () => {
  it('with a {Baroque Works} Leader it offers the opponent’s Characters with cost 4 or less only', () => {
    const g = game(L4.croc, [VN.c3, VN.c4, VN.c5, VN.c6]);
    expect(kind(g)).toBe('choose');
    expect(offered(g)).toEqual([VN.c3, VN.c4].sort());
  });

  it('never offers my own Characters', () => {
    const g = game(L4.croc, [VN.c4]);
    expect(offered(g)).toEqual([VN.c4]);
  });

  it('the selected Character cannot attack during the opponent’s next turn', () => {
    const g = game(L4.croc);
    const t = at(g, 'p2', 'characters', VN.c4);
    choose(g, [t]);
    expect(atMain(g, 'p1')).toBe(true);
    endTurn(g);
    expect(g.decider).toBe('p2');
    expect(canAttack(g, t, g.leader('p1'))).toBe(false);
  });

  it('a Character that was not selected can still attack', () => {
    const g = game(L4.croc);
    choose(g, [at(g, 'p2', 'characters', VN.c4)]);
    endTurn(g);
    expect(canAttack(g, at(g, 'p2', 'characters', VN.c5), g.leader('p1'))).toBe(true);
  });

  it('the restriction ends with the opponent’s next turn: it can attack on their turn after', () => {
    const g = game(L4.croc);
    const t = at(g, 'p2', 'characters', VN.c4);
    choose(g, [t]);
    endTurn(g);
    endTurn(g);
    endTurn(g);
    expect(g.decider).toBe('p2');
    expect(canAttack(g, t, g.leader('p1'))).toBe(true);
  });

  it('the selected Character is neither rested nor K.O.’d: it stays on the field', () => {
    const g = game(L4.croc);
    const t = at(g, 'p2', 'characters', VN.c4);
    choose(g, [t]);
    expect(g.card(t).rested).toBe(false);
  });

  it('"up to 1": may select nothing, and then everything can attack', () => {
    const g = game(L4.croc);
    chooseNone(g);
    endTurn(g);
    expect(canAttack(g, at(g, 'p2', 'characters', VN.c4), g.leader('p1'))).toBe(true);
  });

  it('a Leader without the {Baroque Works} type: no selection is offered and nothing is restricted', () => {
    const g = game(L4.luffy);
    expect(kind(g)).not.toBe('choose');
    expect(atMain(g, 'p1')).toBe(true);
    endTurn(g);
    expect(canAttack(g, at(g, 'p2', 'characters', VN.c4), g.leader('p1'))).toBe(true);
  });

  it('with no opponent Character of cost 4 or less nothing is offered', () => {
    const g = game(L4.croc, [VN.c5, VN.c6]);
    if (kind(g) === 'choose') {
      expect(offered(g)).toEqual([]);
      chooseNone(g);
    }
    expect(atMain(g, 'p1')).toBe(true);
  });
});
