/**
 * OP03-019 Fiery Doll (Red Event, cost 2, {Whitebeard Pirates}).
 * "[Main] Your Leader gains +4000 power during this turn."
 * "[Trigger] Give up to 1 of your opponent's Leader or Character cards -10000 power during this turn."
 */
import { describe, expect, it } from 'vitest';
import {
  act,
  at,
  canCounterWith,
  choose,
  chooseNone,
  donOf,
  kind,
  offeredCards,
  OPP,
  p2Swing,
  passBlock,
  playFromHand,
  pos,
  AT,
} from './helpers-op03-ind-g2.ts';

const X = 'OP03-019';

describe('OP03-019 Fiery Doll', () => {
  it('[Main]: my Leader gains +4000 power this turn (5000 -> 9000); costs 2', () => {
    const g = pos({ hand: [X] }, {});
    playFromHand(g, X);
    expect(g.power(g.leader('p1'))).toBe(9000);
    expect(donOf(g, 'p1')).toEqual({ active: 8, rested: 2 });
  });

  it('it is the Leader only: my Characters keep their power', () => {
    const g = pos({ hand: [X], characters: [OPP.c3] }, {});
    playFromHand(g, X);
    expect(g.power(at(g, 'p1', 'characters', OPP.c3))).toBe(5000);
  });

  it('no target is asked for: the effect resolves on its own', () => {
    const g = pos({ hand: [X] }, { characters: [OPP.c5] });
    playFromHand(g, X);
    expect(kind(g)).toBe('main');
  });

  it('the bonus lasts only this turn', () => {
    const g = pos({ hand: [X] }, {});
    playFromHand(g, X);
    act(g, { type: 'endTurn' });
    expect(g.power(g.leader('p1'))).toBe(5000);
  });

  it('the bonus makes my Leader stronger than the opposing 5000 Leader', () => {
    const g = pos({ hand: [X] }, {});
    playFromHand(g, X);
    expect(g.power(g.leader('p1')) ?? 0).toBeGreaterThan(g.power(g.leader('p2')) ?? 0);
  });

  it('a second copy stacks: +8000 for two plays', () => {
    const g = pos({ hand: [X, X] }, {});
    playFromHand(g, X);
    playFromHand(g, X);
    expect(g.power(g.leader('p1'))).toBe(13000);
  });

  it('it has no [Counter] effect: it cannot be used in the Counter Step', () => {
    const g = pos({ hand: [X] }, { characters: [OPP.c5] }, 'p2');
    p2Swing(g, OPP.c5);
    passBlock(g);
    expect(canCounterWith(g, at(g, 'p1', 'hand', X))).toBe(false);
  });

  it('[Trigger]: -10000 power on an opposing Character this turn', () => {
    const g = pos({ life: [X, OPP.c1, OPP.c1] }, { characters: [AT.slash10] }, 'p2');
    p2Swing(g, AT.slash10);
    passBlock(g);
    act(g, { type: 'endCounter' });
    act(g, { type: 'trigger', activate: true });
    choose(g, [at(g, 'p2', 'characters', AT.slash10)]);
    expect(g.power(at(g, 'p2', 'characters', AT.slash10))).toBe(0);
  });

  it('[Trigger]: the opposing Leader is also a legal target, and is lowered', () => {
    const g = pos({ life: [X, OPP.c1, OPP.c1] }, { characters: [OPP.c5] }, 'p2');
    p2Swing(g, OPP.c5);
    passBlock(g);
    act(g, { type: 'endCounter' });
    act(g, { type: 'trigger', activate: true });
    expect(offeredCards(g).length).toBe(2);
    choose(g, [g.leader('p2')]);
    expect(g.power(g.leader('p2'))).toBeLessThanOrEqual(0);
  });

  it('[Trigger]: "up to 1": none may be chosen', () => {
    const g = pos({ life: [X, OPP.c1, OPP.c1] }, { characters: [OPP.c5] }, 'p2');
    p2Swing(g, OPP.c5);
    passBlock(g);
    act(g, { type: 'endCounter' });
    act(g, { type: 'trigger', activate: true });
    chooseNone(g);
    expect(g.power(at(g, 'p2', 'characters', OPP.c5))).toBe(7000);
  });
});
