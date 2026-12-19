/**
 * OP06-021 Perona (Leader, Green/Black, 5000, 4 Life).
 * "[Activate: Main] [Once Per Turn] Choose one:
 *  - Rest up to 1 of your opponent's Characters with a cost of 4 or less.
 *  - Give up to 1 of your opponent's Characters -1 cost during this turn."
 */
import { describe, expect, it } from 'vitest';
import {
  activate,
  at,
  canActivate,
  choose,
  chooseNone,
  costOf,
  endTurn,
  kind,
  LEADER,
  NF,
  offered,
  optionChoices,
  pickOpt,
  pos,
  restedOf,
} from './helpers-op06-ind-g1.ts';

/** p2 Characters: Komachiyo cost 1, Marco cost 3, Hajrudin cost 4, Kingdew cost 5. */
function game() {
  return pos(
    { leader: LEADER.perona, characters: [NF.p3000] },
    { characters: [NF.p3000, NF.p5000, NF.p6000, NF.p7000] },
  );
}

describe('OP06-021 Perona', () => {
  it('offers two modes', () => {
    const g = game();
    activate(g, g.leader('p1'));
    expect(kind(g)).toBe('choose');
    expect(optionChoices(g)).toHaveLength(2);
  });

  it('mode 1: rests an opposing Character with cost 4 (the boundary)', () => {
    const g = game();
    activate(g, g.leader('p1'));
    pickOpt(g, '0');
    choose(g, [at(g, 'p2', 'characters', NF.p6000)]);
    expect(restedOf(g, at(g, 'p2', 'characters', NF.p6000))).toBe(true);
    expect(g.zone('p2', 'characters').filter((c) => c.rested)).toHaveLength(1);
  });

  it('mode 1: a Character with cost 5 is not offered, nor is my own Character', () => {
    const g = game();
    activate(g, g.leader('p1'));
    pickOpt(g, '0');
    expect(offered(g)).toEqual([NF.p3000, NF.p5000, NF.p6000].sort());
  });

  it('mode 1 "up to 1": may rest nothing', () => {
    const g = game();
    activate(g, g.leader('p1'));
    pickOpt(g, '0');
    chooseNone(g);
    expect(g.zone('p2', 'characters').some((c) => c.rested)).toBe(false);
  });

  it('mode 2: gives an opposing Character -1 cost this turn', () => {
    const g = game();
    const target = at(g, 'p2', 'characters', NF.p7000);
    activate(g, g.leader('p1'));
    pickOpt(g, '1');
    choose(g, [target]);
    expect(costOf(g, target)).toBe(4);
    expect(costOf(g, at(g, 'p2', 'characters', NF.p6000))).toBe(4);
    expect(costOf(g, at(g, 'p2', 'characters', NF.p5000))).toBe(3);
  });

  it('mode 2: any cost can be chosen (cost 5 is offered) and my own Characters are not', () => {
    const g = game();
    activate(g, g.leader('p1'));
    pickOpt(g, '1');
    expect(offered(g)).toEqual([NF.p3000, NF.p5000, NF.p6000, NF.p7000].sort());
  });

  it('mode 2 does not rest anything, mode 1 does not change a cost', () => {
    const g = game();
    activate(g, g.leader('p1'));
    pickOpt(g, '1');
    choose(g, [at(g, 'p2', 'characters', NF.p7000)]);
    expect(g.zone('p2', 'characters').some((c) => c.rested)).toBe(false);
    const g2 = game();
    activate(g2, g2.leader('p1'));
    pickOpt(g2, '0');
    choose(g2, [at(g2, 'p2', 'characters', NF.p6000)]);
    expect(costOf(g2, at(g2, 'p2', 'characters', NF.p6000))).toBe(4);
  });

  it('the -1 cost lasts this turn only', () => {
    const g = game();
    const target = at(g, 'p2', 'characters', NF.p7000);
    activate(g, g.leader('p1'));
    pickOpt(g, '1');
    choose(g, [target]);
    endTurn(g);
    expect(g.decider).toBe('p2');
    expect(costOf(g, target)).toBe(5);
  });

  it('[Once Per Turn]: after one mode is used the Leader cannot be activated again', () => {
    const g = game();
    activate(g, g.leader('p1'));
    pickOpt(g, '0');
    choose(g, [at(g, 'p2', 'characters', NF.p6000)]);
    expect(kind(g)).toBe('main');
    expect(canActivate(g, g.leader('p1'))).toBe(false);
  });
});
