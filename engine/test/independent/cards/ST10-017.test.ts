/**
 * ST10-017 Punk Vise (Event, Purple, cost 3, {Kid Pirates}).
 * "[Main] Rest up to 1 of your opponent's Characters with a cost of 2 or less, and add up to 1 DON!!
 *  card from your DON!! deck and rest it.
 *  [Trigger] Add up to 1 DON!! card from your DON!! deck and set it as active."
 */
import { describe, expect, it } from 'vitest';
import {
  act,
  addDon,
  at,
  atMain,
  choose,
  chooseNone,
  choices,
  don,
  kind,
  playFromHand,
  pos,
  ST10,
  trash,
  VN,
} from './helpers-st10-14-ind-g1.ts';
import { attack, passBlock } from '../helpers.ts';

const U = 'ST10-017';

/** Purple/Red Leader so the Purple event is playable; 7 DON!! in the cost area, 3 in the DON!! deck. */
const game = (p2chars: (string | { card: string; rested: boolean })[]) =>
  pos({ leader: ST10.law, hand: [U], costArea: { active: 7, rested: 0 } }, { characters: p2chars });

describe('ST10-017 Punk Vise', () => {
  it('[Main] rests an opponent Character with cost 2 (the boundary) and adds 1 rested DON!!', () => {
    const g = game([VN.c2, VN.c3]);
    playFromHand(g, U);
    expect(choices(g)).toEqual([at(g, 'p2', 'characters', VN.c2)]);
    choose(g, [at(g, 'p2', 'characters', VN.c2)]);
    addDon(g, 1);
    expect(g.zone('p2', 'characters').find((c) => c.card === VN.c2)?.rested).toBe(true);
    expect(don(g, 'p1')).toMatchObject({ active: 4, rested: 4, deck: 2 });
    expect(trash(g)).toEqual([U]);
  });

  it('does not offer a Character with cost 3', () => {
    const g = game([VN.c3]);
    playFromHand(g, U);
    // Nothing to rest: only the DON!! part is left.
    expect(choices(g)).toEqual([]);
    expect(addDon(g, 1)).toBe(true);
    expect(g.zone('p2', 'characters')[0]?.rested).toBe(false);
  });

  it('the added DON!! is rested, not active', () => {
    const g = game([VN.c2]);
    playFromHand(g, U);
    choose(g, [at(g, 'p2', 'characters', VN.c2)]);
    addDon(g, 1);
    expect(don(g, 'p1').active).toBe(4);
    expect(don(g, 'p1').rested).toBe(4); // 3 for the cost + 1 added
  });

  it('"up to 1": may rest nothing and still add the DON!!', () => {
    const g = game([VN.c2]);
    playFromHand(g, U);
    chooseNone(g);
    addDon(g, 1);
    expect(g.zone('p2', 'characters')[0]?.rested).toBe(false);
    expect(don(g, 'p1').deck).toBe(2);
  });

  it('"up to 1": may add no DON!! and still rest the Character', () => {
    const g = game([VN.c2]);
    playFromHand(g, U);
    choose(g, [at(g, 'p2', 'characters', VN.c2)]);
    addDon(g, 0);
    expect(g.zone('p2', 'characters')[0]?.rested).toBe(true);
    expect(don(g, 'p1').deck).toBe(3);
  });

  it('with no Character to rest, the DON!! is still added', () => {
    const g = game([]);
    playFromHand(g, U);
    expect(addDon(g, 1)).toBe(true); // straight to the DON!! count question
    expect(don(g, 'p1')).toMatchObject({ rested: 4, deck: 2 });
  });

  it('an already rested Character with cost 2 stays rested and is harmless', () => {
    const g = game([{ card: VN.c2, rested: true }]);
    playFromHand(g, U);
    if (kind(g) === 'choose' && choices(g).length) choose(g, [at(g, 'p2', 'characters', VN.c2)]);
    addDon(g, 1);
    expect(g.zone('p2', 'characters')[0]?.rested).toBe(true);
  });

  it('[Main] cannot be played with fewer than 3 active DON!!', () => {
    const g = pos({ leader: ST10.law, hand: [U], costArea: { active: 2, rested: 0 } }, {});
    expect(g.legal().some((a) => a.type === 'playCard')).toBe(false);
  });

  it('[Trigger]: adds 1 DON!! from the DON!! deck and sets it as ACTIVE', () => {
    const g = pos(
      { leader: ST10.law, life: [U, VN.mohji, VN.mohji], costArea: { active: 3, rested: 0 } },
      { characters: [VN.c3] },
      'p2',
    );
    attack(g, at(g, 'p2', 'characters', VN.c3), g.leader('p1'));
    passBlock(g);
    for (let i = 0; i < 5 && kind(g) === 'counter'; i++) act(g, { type: 'endCounter' });
    expect(kind(g)).toBe('trigger');
    act(g, { type: 'trigger', activate: true });
    addDon(g, 1);
    expect(don(g, 'p1')).toMatchObject({ active: 4, rested: 0, deck: 6 });
    expect(atMain(g, 'p2')).toBe(true);
  });
});
