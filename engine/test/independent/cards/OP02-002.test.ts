/**
 * OP02-002 Monkey.D.Garp (Leader, 5000, 4 Life, {Navy}, <Strike>).
 * "[Your Turn] When this Leader or any of your Characters is given a DON!! card, give up to 1 of
 *  your opponent's Characters with a cost of 7 or less -1 cost during this turn."
 * Official Q&A: a Character whose printed cost is 8 or more but has been reduced to 7 or less by
 * another effect can be chosen.
 * Scenery: vanilla Characters OP02-060 (V.c1, cost 1), OP01-018 (V.c4, cost 4), OP02-020 (V.c7,
 * cost 7), OP12-005 (V.c8, cost 8); OP02-112 Bell-mere (-1 cost).
 */
import { describe, expect, it } from 'vitest';
import {
  act,
  bellmere,
  C,
  choose,
  chooseNone,
  cost,
  endTurn,
  kind,
  mine,
  offeredCards,
  V,
} from './helpers-op02-ind-g5.ts';

const GL = C.garpLeader;
const game = (p1: object = {}, p2: object = { characters: [V.c4] }) => mine(p1, p2, GL);
const give = (g: ReturnType<typeof game>, target: string) => act(g, { type: 'giveDon', target });

describe('OP02-002 Monkey.D.Garp: [Your Turn] when given a DON!!, an opposing cost 7 or less Character -1 cost', () => {
  it('giving a DON!! to the Leader: a cost 4 Character becomes cost 3', () => {
    const g = game();
    give(g, g.leader('p1'));
    choose(g, [g.find('p2', 'characters', V.c4)]);
    expect(cost(g, g.find('p2', 'characters', V.c4))).toBe(3);
  });

  it('giving a DON!! to one of your Characters works too', () => {
    const g = game({ characters: [V.c1] });
    give(g, g.find('p1', 'characters', V.c1));
    choose(g, [g.find('p2', 'characters', V.c4)]);
    expect(cost(g, g.find('p2', 'characters', V.c4))).toBe(3);
  });

  it('each DON!! given triggers it again: two DON!! take cost 4 to cost 2', () => {
    const g = game();
    give(g, g.leader('p1'));
    choose(g, [g.find('p2', 'characters', V.c4)]);
    give(g, g.leader('p1'));
    choose(g, [g.find('p2', 'characters', V.c4)]);
    expect(cost(g, g.find('p2', 'characters', V.c4))).toBe(2);
  });

  it('cost 7 is a legal target, cost 8 is not', () => {
    const g = game({}, { characters: [V.c7, V.c8] });
    give(g, g.leader('p1'));
    expect(offeredCards(g)).toEqual([V.c7]);
  });

  it('Q&A: a cost 8 Character reduced to 7 by Bell-mere can be chosen and goes to 6', () => {
    const g = game({ characters: [C.bellmere] }, { characters: [V.c8] });
    bellmere(g, g.find('p2', 'characters', V.c8), g.find('p1', 'characters', C.bellmere));
    expect(cost(g, g.find('p2', 'characters', V.c8))).toBe(7);
    give(g, g.leader('p1'));
    choose(g, [g.find('p2', 'characters', V.c8)]);
    expect(cost(g, g.find('p2', 'characters', V.c8))).toBe(6);
  });

  it('"up to 1": choosing nobody changes nothing', () => {
    const g = game();
    give(g, g.leader('p1'));
    chooseNone(g);
    expect(cost(g, g.find('p2', 'characters', V.c4))).toBe(4);
  });

  it('only 1 of 2 Characters is reduced', () => {
    const g = game({}, { characters: [V.c4, V.c7] });
    give(g, g.leader('p1'));
    choose(g, [g.find('p2', 'characters', V.c7)]);
    expect(cost(g, g.find('p2', 'characters', V.c7))).toBe(6);
    expect(cost(g, g.find('p2', 'characters', V.c4))).toBe(4);
  });

  it('only opposing Characters are offered, not your own', () => {
    const g = game({ characters: [V.c1] }, { characters: [V.c4] });
    give(g, g.leader('p1'));
    expect(offeredCards(g)).toEqual([V.c4]);
  });

  it('the reduction lasts only this turn', () => {
    const g = game();
    give(g, g.leader('p1'));
    choose(g, [g.find('p2', 'characters', V.c4)]);
    endTurn(g);
    expect(cost(g, g.find('p2', 'characters', V.c4))).toBe(4);
  });

  it('with no opposing Character giving a DON!! just attaches it', () => {
    const g = game({}, {});
    give(g, g.leader('p1'));
    expect(kind(g)).toBe('main');
    expect(g.card(g.leader('p1')).don).toBe(1);
  });
});
