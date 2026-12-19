/**
 * OP01-029 Radical Beam!! (Red Event, cost 1, {Straw Hat Crew}).
 * "[Counter] Up to 1 of your Leader or Character cards gains +2000 power during this battle. Then, if
 * you have 2 or less Life cards, that card gains an additional +2000 power.
 * [Trigger] Up to 1 of your Leader or Character cards gains +1000 power during this turn."
 */
import { describe, expect, it } from 'vitest';
import { act, attack, passBlock } from '../helpers.ts';
import {
  at,
  choices,
  choose,
  chooseNone,
  closeCounter,
  counterStep,
  donOf,
  kind,
  NF,
  pos,
  pw,
  SC1,
  times,
  trash,
  useCounter,
} from './helpers-op01-ind-g2.ts';

const RB = 'OP01-029';
const MOHJI = 'OP02-060';

function setup(lives: number, attacker: string) {
  return counterStep(
    { hand: [RB], life: times(lives, MOHJI) },
    { characters: [attacker] },
    attacker,
  );
}
const use = (g: ReturnType<typeof setup>['g']) => {
  useCounter(g, at(g, 'p1', 'hand', RB), g.leader('p1'));
  choose(g, [g.leader('p1')]);
};

describe('OP01-029 Radical Beam!!', () => {
  it('with 3 Life: only +2000 (Leader 5000 to 7000)', () => {
    const { g } = setup(3, SC1.c4);
    use(g);
    expect(pw(g, g.leader('p1'))).toBe(7000);
  });

  it('with 2 Life: the additional +2000 applies (Leader 5000 to 9000)', () => {
    const { g } = setup(2, SC1.c4);
    use(g);
    expect(pw(g, g.leader('p1'))).toBe(9000);
  });

  it('with 1 Life: also +4000 in total', () => {
    const { g } = setup(1, SC1.c4);
    use(g);
    expect(pw(g, g.leader('p1'))).toBe(9000);
  });

  it('with 4 Life or more there is no bonus either', () => {
    const { g } = setup(4, SC1.c4);
    use(g);
    expect(pw(g, g.leader('p1'))).toBe(7000);
  });

  it('battle, 3 Life: +2000 makes the Leader 7000, an 8000 attacker still hits', () => {
    const { g } = setup(3, SC1.c6);
    use(g);
    closeCounter(g);
    expect(g.life('p1')).toBe(2);
  });

  it('battle, 2 Life: the extra +2000 makes the Leader 9000, so the same 8000 attacker is stopped', () => {
    const { g } = setup(2, SC1.c6);
    use(g);
    closeCounter(g);
    expect(g.life('p1')).toBe(2);
  });

  it('battle, 3 Life: a 7000 attacker ties the 7000 Leader and the attacker wins the tie (damage)', () => {
    const { g } = setup(3, SC1.c5);
    use(g);
    closeCounter(g);
    expect(g.life('p1')).toBe(2);
  });

  it('the boost is for the battle only: after it, the Leader is back to 5000', () => {
    const { g } = setup(2, SC1.c4);
    use(g);
    closeCounter(g);
    expect(pw(g, g.leader('p1'))).toBe(5000);
  });

  it('"up to 1": choosing nobody gives nothing; the Event is spent and costs 1 DON!!', () => {
    const { g } = setup(2, SC1.c4);
    useCounter(g, at(g, 'p1', 'hand', RB), g.leader('p1'));
    chooseNone(g);
    expect(pw(g, g.leader('p1'))).toBe(5000);
    expect(donOf(g, 'p1')).toMatchObject({ active: 9, rested: 1 });
    expect(trash(g, 'p1')).toEqual([RB]);
  });

  it('can boost one of my Characters instead: it gets the same +2000 / +4000 and my Leader stays unboosted', () => {
    const g = pos(
      { hand: [RB], life: times(2, MOHJI), characters: [{ card: NF.p5000, rested: true }] },
      { characters: [SC1.c5] },
      'p2',
    );
    const mine = at(g, 'p1', 'characters', NF.p5000);
    attack(g, at(g, 'p2', 'characters', SC1.c5), mine);
    passBlock(g);
    useCounter(g, at(g, 'p1', 'hand', RB), mine);
    expect(choices(g)).toContain(mine);
    expect(choices(g)).toContain(g.leader('p1'));
    choose(g, [mine]);
    expect(pw(g, mine)).toBe(9000);
    expect(pw(g, g.leader('p1'))).toBe(5000);
  });

  it('[Trigger]: gives my Leader +1000 power this turn', () => {
    const g = pos({ life: [RB, MOHJI, MOHJI] }, { characters: [SC1.c4] }, 'p2');
    attack(g, at(g, 'p2', 'characters', SC1.c4), g.leader('p1'));
    passBlock(g);
    act(g, { type: 'endCounter' });
    expect(kind(g)).toBe('trigger');
    act(g, { type: 'trigger', activate: true });
    choose(g, [g.leader('p1')]);
    expect(pw(g, g.leader('p1'))).toBe(6000);
  });

  it('[Trigger] is +1000 only (no Life bonus): a Character gets exactly +1000', () => {
    const g = pos({ life: [RB, MOHJI], characters: [NF.p3000] }, { characters: [SC1.c4] }, 'p2');
    attack(g, at(g, 'p2', 'characters', SC1.c4), g.leader('p1'));
    passBlock(g);
    act(g, { type: 'endCounter' });
    act(g, { type: 'trigger', activate: true });
    choose(g, [at(g, 'p1', 'characters', NF.p3000)]);
    expect(pw(g, at(g, 'p1', 'characters', NF.p3000))).toBe(4000);
  });
});
