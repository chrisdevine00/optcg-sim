/**
 * OP01-028 Green Star Rafflesia (Red Event, cost 1, {Straw Hat Crew}).
 * "[Counter] Give up to 1 of your opponent's Leader or Character cards -2000 power during this turn.
 * [Trigger] Activate this card's [Counter] effect."
 */
import { describe, expect, it } from 'vitest';
import { act, attack, isLegal, passBlock } from '../helpers.ts';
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

const GS = 'OP01-028';

function setup(p2chars: string[] = []) {
  return counterStep({ hand: [GS] }, { characters: [SC1.c4, ...p2chars] }, SC1.c4);
}
const use = (g: ReturnType<typeof setup>['g']) =>
  useCounter(g, at(g, 'p1', 'hand', GS), g.leader('p1'));

describe('OP01-028 Green Star Rafflesia', () => {
  it('[Counter]: -2000 on the 6000 attacker (to 4000) means it loses to my 5000 Leader: no damage', () => {
    const { g, atk } = setup();
    use(g);
    choose(g, [atk]);
    expect(pw(g, atk)).toBe(4000);
    closeCounter(g);
    expect(g.life('p1')).toBe(3);
  });

  it('a 7000 attacker at 5000 still ties my 5000 Leader and deals damage (the effect is only -2000)', () => {
    const { g, atk } = counterStep({ hand: [GS] }, { characters: [SC1.c5] }, SC1.c5);
    use(g);
    choose(g, [atk]);
    expect(pw(g, atk)).toBe(5000);
    closeCounter(g);
    expect(g.life('p1')).toBe(2);
  });

  it('can target the opponent’s Leader as well', () => {
    const { g } = setup();
    use(g);
    expect(choices(g)).toContain(g.leader('p2'));
    choose(g, [g.leader('p2')]);
    expect(pw(g, g.leader('p2'))).toBe(3000);
  });

  it('offers the opponent’s Leader and Characters only, never my own Leader or Characters', () => {
    const { g } = counterStep(
      { hand: [GS], characters: [NF.p3000] },
      { characters: [SC1.c4, SC1.c2] },
      SC1.c4,
    );
    use(g);
    expect(choices(g).sort()).toEqual(
      [g.leader('p2'), at(g, 'p2', 'characters', SC1.c4), at(g, 'p2', 'characters', SC1.c2)].sort(),
    );
  });

  it('"up to 1": choosing nobody leaves every power as it was, and the 6000 attacker hits', () => {
    const { g } = setup();
    use(g);
    chooseNone(g);
    closeCounter(g);
    expect(g.life('p1')).toBe(2);
  });

  it('costs 1 DON!!: one gets rested and the Event goes to the trash', () => {
    const { g } = setup();
    use(g);
    expect(donOf(g, 'p1')).toMatchObject({ active: 9, rested: 1 });
    expect(trash(g, 'p1')).toEqual([GS]);
  });

  it('is a [Counter] only: it cannot be played from hand in my own Main Phase', () => {
    const g = pos({ hand: [GS] }, { characters: [SC1.c4] });
    expect(isLegal(g, { type: 'playCard', card: at(g, 'p1', 'hand', GS) })).toBe(false);
  });

  it('cannot be used in the Counter Step with no active DON!!', () => {
    const g = pos(
      { hand: [GS], costArea: { active: 0, rested: 10 } },
      { characters: [SC1.c4] },
      'p2',
    );
    attack(g, at(g, 'p2', 'characters', SC1.c4), g.leader('p1'));
    passBlock(g);
    expect(canCounterWith(g, at(g, 'p1', 'hand', GS))).toBe(false);
  });

  it('[Trigger]: activating it from Life applies the [Counter] effect for free (-2000 on an opposing Character)', () => {
    const g = pos({ life: [GS, 'OP02-060', 'OP02-060'] }, { characters: [SC1.c4] }, 'p2');
    const atk = at(g, 'p2', 'characters', SC1.c4);
    attack(g, atk, g.leader('p1'));
    passBlock(g);
    act(g, { type: 'endCounter' });
    expect(kind(g)).toBe('trigger');
    act(g, { type: 'trigger', activate: true });
    choose(g, [atk]);
    expect(pw(g, atk)).toBe(4000);
    expect(donOf(g, 'p1')).toMatchObject({ active: 10, rested: 0 });
  });

  it('[Trigger] declined: the card is added to my hand and no power changes', () => {
    const g = pos({ life: [GS, 'OP02-060', 'OP02-060'] }, { characters: [SC1.c4] }, 'p2');
    const atk = at(g, 'p2', 'characters', SC1.c4);
    attack(g, atk, g.leader('p1'));
    passBlock(g);
    act(g, { type: 'endCounter' });
    act(g, { type: 'trigger', activate: false });
    expect(g.zone('p1', 'hand').map((c) => c.card)).toEqual([GS]);
    expect(pw(g, atk)).toBe(6000);
  });
});
