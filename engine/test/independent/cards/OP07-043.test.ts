/**
 * OP07-043 Salome (Character, Blue, cost 1, 2000, Counter 1000, types Animal / Kuja Pirates).
 *
 * Card text: "[Your Turn] [On Play] Up to 1 of your [Boa Hancock] cards gains +2000 power during
 * this turn."
 *
 * Rules: "[Boa Hancock]" is an exact card name (CR 2-1-2); "cards" includes the Leader. "Up to 1"
 * allows choosing none (CR 8-4-4-1). "During this turn" ends in the End Phase (RL-09).
 */
import { describe, expect, it } from 'vitest';
import { endTurn, play } from '../helpers.ts';
import { BLUE, choiceCards, choose, chooseNone, myTurn, RED, side, VAN } from './kit.ts';
import { C, G3 } from './helpers-op07-ind-g3.ts';
import type { PlayerSpec } from '@optcg/engine';

function game(
  p1: Partial<PlayerSpec> = {},
  leader: string = G3.kujaLeader,
  p2: Partial<PlayerSpec> = {},
) {
  return myTurn(
    side(leader, BLUE, {
      hand: [C.salome],
      costArea: { active: 1, rested: 0 },
      characters: [G3.hancockKuja6],
      ...p1,
    }),
    side(G3.luffy, RED, p2),
  );
}

describe('OP07-043 Salome: [On Play] up to 1 [Boa Hancock] gains +2000 this turn', () => {
  it('happy path: a [Boa Hancock] Character gains +2000', () => {
    const g = game({}, G3.luffy);
    const hancock = g.find('p1', 'characters', G3.hancockKuja6);
    play(g, g.find('p1', 'hand', C.salome));
    choose(g, [hancock]);
    expect(g.power(hancock)).toBe(10000);
  });

  it('only cards named [Boa Hancock] are offered: not Salome, not other Characters', () => {
    const g = game({ characters: [G3.hancockKuja6, VAN.marco] }, G3.luffy);
    play(g, g.find('p1', 'hand', C.salome));
    expect(choiceCards(g)).toEqual([G3.hancockKuja6]);
  });

  it('a [Boa Hancock] Leader is a "card" of yours and can be chosen', () => {
    const g = game();
    play(g, g.find('p1', 'hand', C.salome));
    expect(choiceCards(g)).toEqual([G3.kujaLeader, G3.hancockKuja6].sort());
    choose(g, [g.leader('p1')]);
    expect(g.power(g.leader('p1'))).toBe(7000);
    expect(g.power(g.find('p1', 'characters', G3.hancockKuja6))).toBe(8000);
  });

  it('the opponent’s [Boa Hancock] is not offered', () => {
    const g = game({}, G3.luffy, { characters: [G3.hancockKuja6] });
    play(g, g.find('p1', 'hand', C.salome));
    expect(choiceCards(g)).toEqual([G3.hancockKuja6]);
    const mine = g.find('p1', 'characters', G3.hancockKuja6);
    choose(g, [mine]);
    expect(g.power(g.find('p2', 'characters', G3.hancockKuja6))).toBe(8000);
    expect(g.power(mine)).toBe(10000);
  });

  it('"up to 1": at most one of two [Boa Hancock] cards gains power', () => {
    const g = game({ characters: [G3.hancockKuja6, G3.hancockKuja6] }, G3.luffy);
    play(g, g.find('p1', 'hand', C.salome));
    const [a, b] = [
      g.find('p1', 'characters', G3.hancockKuja6, 0),
      g.find('p1', 'characters', G3.hancockKuja6, 1),
    ];
    choose(g, [a]);
    expect([g.power(a)!, g.power(b)!].sort((x, y) => x - y)).toEqual([8000, 10000]);
  });

  it('CR 8-4-4-1: "up to" lets the player choose none', () => {
    const g = game({}, G3.luffy);
    play(g, g.find('p1', 'hand', C.salome));
    chooseNone(g);
    expect(g.power(g.find('p1', 'characters', G3.hancockKuja6))).toBe(8000);
  });

  it('no [Boa Hancock] on the field: nothing to choose and Salome is still played', () => {
    const g = game({ characters: [VAN.marco] }, G3.luffy);
    play(g, g.find('p1', 'hand', C.salome));
    expect(g.zone('p1', 'characters')).toHaveLength(2);
    expect(g.power(g.find('p1', 'characters', VAN.marco))).toBe(5000);
  });

  it('"during this turn": the bonus is gone on the next turn', () => {
    const g = game({}, G3.luffy);
    const hancock = g.find('p1', 'characters', G3.hancockKuja6);
    play(g, g.find('p1', 'hand', C.salome));
    choose(g, [hancock]);
    expect(g.power(hancock)).toBe(10000);
    endTurn(g);
    expect(g.power(hancock)).toBe(8000);
  });
});
