/**
 * OP01-026 Gum-Gum Fire-Fist Pistol Red Hawk (Red Event, cost 2, {Straw Hat Crew}/{Supernovas}).
 * "[Counter] Up to 1 of your Leader or Character cards gains +4000 power during this battle. Then,
 * K.O. up to 1 of your opponent's Characters with 4000 power or less.
 * [Trigger] Give up to 1 of your opponent's Leader or Character cards -10000 power during this turn."
 * Official Q&A: if the attacking Character is K.O.'d by this effect, the battle ends without a Damage
 * Step (the attacker is not on the field at the end of the Counter Step) and you may still activate a [Counter].
 */
import { describe, expect, it } from 'vitest';
import { act, attack, passBlock } from '../helpers.ts';
import {
  at,
  canCounterWith,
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
  trash,
  useCounter,
} from './helpers-op01-ind-g2.ts';

const RH = 'OP01-026';

function setup(p2chars: string[] = [], attacker: string = SC1.c4, hand: string[] = [RH]) {
  return counterStep({ hand }, { characters: [attacker, ...p2chars] }, attacker);
}

function use(g: ReturnType<typeof setup>['g'], target = g.leader('p1')) {
  useCounter(g, at(g, 'p1', 'hand', RH), target);
}

describe('OP01-026 Gum-Gum Fire-Fist Pistol Red Hawk', () => {
  it('[Counter]: +4000 on my Leader during the battle (5000 to 9000) beats a 6000 attacker: no damage', () => {
    const { g } = setup();
    use(g);
    choose(g, [g.leader('p1')]);
    if (kind(g) === 'choose') chooseNone(g);
    expect(pw(g, g.leader('p1'))).toBe(9000);
    closeCounter(g);
    expect(g.life('p1')).toBe(3);
  });

  it('without the Counter the same 6000 attacker hits the 5000 Leader (baseline)', () => {
    const { g } = setup();
    closeCounter(g);
    expect(g.life('p1')).toBe(2);
  });

  it('then K.O. up to 1 opposing Character with 4000 power or less: a 4000 Character is K.O.’d', () => {
    const { g } = setup([NF.p4000]);
    use(g);
    choose(g, [g.leader('p1')]);
    choose(g, [at(g, 'p2', 'characters', NF.p4000)]);
    expect(trash(g, 'p2')).toEqual([NF.p4000]);
  });

  it('only Characters with 4000 power or less are offered: 3000 and 4000 yes, 5000 and the 6000 attacker no', () => {
    const { g } = setup([NF.p3000, NF.p4000, NF.p5000]);
    use(g);
    choose(g, [g.leader('p1')]);
    expect(kind(g)).toBe('choose');
    expect(choices(g).sort()).toEqual(
      [at(g, 'p2', 'characters', NF.p3000), at(g, 'p2', 'characters', NF.p4000)].sort(),
    );
  });

  it('"up to 1": at most one Character is K.O.’d even when two qualify', () => {
    const { g } = setup([NF.p3000, NF.p4000]);
    use(g);
    choose(g, [g.leader('p1')]);
    choose(g, [at(g, 'p2', 'characters', NF.p3000)]);
    expect(trash(g, 'p2')).toEqual([NF.p3000]);
    expect(at(g, 'p2', 'characters', NF.p4000)).toBeTruthy();
  });

  it('"Then": choosing no power target does not stop the K.O.', () => {
    const { g } = setup([NF.p4000]);
    use(g);
    chooseNone(g);
    choose(g, [at(g, 'p2', 'characters', NF.p4000)]);
    expect(trash(g, 'p2')).toEqual([NF.p4000]);
  });

  it('the +4000 can go on one of my Characters instead of the Leader', () => {
    const g = pos(
      { hand: [RH], characters: [{ card: NF.p5000, rested: true }] },
      { characters: [SC1.c5] },
      'p2',
    );
    const mine = at(g, 'p1', 'characters', NF.p5000);
    attack(g, at(g, 'p2', 'characters', SC1.c5), mine);
    passBlock(g);
    use(g, mine);
    choose(g, [mine]);
    if (kind(g) === 'choose') chooseNone(g);
    expect(pw(g, mine)).toBe(9000);
    closeCounter(g);
    expect(at(g, 'p1', 'characters', NF.p5000)).toBeTruthy();
    expect(trash(g, 'p1')).toEqual([RH]);
  });

  it('Q&A: K.O.ing the attacking Character ends the battle with no damage', () => {
    const { g, atk } = setup([], NF.p4000);
    use(g);
    choose(g, [g.leader('p1')]);
    choose(g, [atk]);
    expect(trash(g, 'p2')).toEqual([NF.p4000]);
    closeCounter(g);
    expect(g.life('p1')).toBe(3);
    expect(g.decider).toBe('p2');
  });

  it('Q&A: after the attacker is K.O.’d I am still in the Counter Step and may activate another [Counter]', () => {
    const { g, atk } = setup([], NF.p4000, [RH, RH]);
    use(g);
    choose(g, [g.leader('p1')]);
    choose(g, [atk]);
    expect(kind(g)).toBe('counter');
    expect(g.decider).toBe('p1');
    expect(canCounterWith(g, at(g, 'p1', 'hand', RH))).toBe(true);
  });

  it('costs 2 DON!!: two get rested and the Event goes to the trash', () => {
    const { g } = setup();
    use(g);
    expect(donOf(g, 'p1')).toMatchObject({ active: 8, rested: 2 });
    expect(trash(g, 'p1')).toEqual([RH]);
  });

  it('cannot be used with fewer than 2 active DON!!', () => {
    const g = pos(
      { hand: [RH], costArea: { active: 1, rested: 9 } },
      { characters: [SC1.c4] },
      'p2',
    );
    attack(g, at(g, 'p2', 'characters', SC1.c4), g.leader('p1'));
    passBlock(g);
    expect(canCounterWith(g, at(g, 'p1', 'hand', RH))).toBe(false);
  });

  it('[Trigger]: revealed as a Life card, it gives an opposing Character -10000 power this turn', () => {
    const g = pos({ life: [RH, 'OP02-060', 'OP02-060'] }, { characters: [SC1.c4, SC1.c6] }, 'p2');
    const big = at(g, 'p2', 'characters', SC1.c6);
    attack(g, at(g, 'p2', 'characters', SC1.c4), g.leader('p1'));
    passBlock(g);
    act(g, { type: 'endCounter' });
    expect(kind(g)).toBe('trigger');
    act(g, { type: 'trigger', activate: true });
    choose(g, [big]);
    expect(pw(g, big)).toBe(-2000);
  });

  it('[Trigger] can also target the opponent’s Leader but never my own cards', () => {
    const g = pos(
      { life: [RH, 'OP02-060', 'OP02-060'], characters: [NF.p3000] },
      { characters: [SC1.c4] },
      'p2',
    );
    attack(g, at(g, 'p2', 'characters', SC1.c4), g.leader('p1'));
    passBlock(g);
    act(g, { type: 'endCounter' });
    act(g, { type: 'trigger', activate: true });
    const offered = choices(g);
    expect(offered).toContain(g.leader('p2'));
    expect(offered).toContain(at(g, 'p2', 'characters', SC1.c4));
    expect(offered).not.toContain(g.leader('p1'));
    expect(offered).not.toContain(at(g, 'p1', 'characters', NF.p3000));
    choose(g, [g.leader('p2')]);
    expect(pw(g, g.leader('p2'))).toBe(-5000);
  });
});
