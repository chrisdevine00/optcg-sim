/**
 * OP06-112 Raizo (Yellow Character, cost 3, 4000, Counter +1000, {Land of Wano}/{The Akazaya Nine}).
 * Text: "[When Attacking] You may trash 1 card from your hand: Rest up to 1 of your opponent's DON!! cards.
 * [Trigger] If your opponent has 3 or less Life cards, play this card."
 */
import { describe, expect, it } from 'vitest';
import { attack, noDefence } from '../helpers.ts';
import {
  C,
  mine,
  theirs,
  zone,
  n,
  drive,
  donOf,
  hitAndTrigger,
  kind,
} from './helpers-op06-ind-g4.ts';

const RAI = 'OP06-112';

function swing(p1: Parameters<typeof mine>[0] = {}, p2: Parameters<typeof mine>[1] = {}) {
  const g = mine({ characters: [RAI], hand: [C.c1, C.c2], ...p1 }, p2);
  attack(g, g.find('p1', 'characters', RAI), g.leader('p2'));
  return g;
}

describe('OP06-112 Raizo: trash 1 card to rest an opposing DON!!', () => {
  it("rests exactly 1 of the opponent's active DON!! and trashes 1 card", () => {
    const g = swing();
    drive(g, 'p1', { picks: [['DON']] });
    expect(donOf(g, 'p2')).toMatchObject({ active: 9, rested: 1 });
    expect(n(g, 'p1', 'hand')).toBe(1);
    expect(n(g, 'p1', 'trash')).toBe(1);
  });

  it('our own DON!! are not affected', () => {
    const g = swing();
    drive(g, 'p1', { picks: [['DON']] });
    expect(donOf(g, 'p1')).toMatchObject({ active: 10, rested: 0 });
  });

  it('declining the cost: nothing is trashed and no DON!! is rested', () => {
    const g = swing();
    drive(g, 'p1', { use: [false] });
    expect(n(g, 'p1', 'hand')).toBe(2);
    expect(donOf(g, 'p2')).toMatchObject({ active: 10, rested: 0 });
  });

  it('"up to 1": after paying, may rest none', () => {
    const g = swing();
    drive(g, 'p1', { picks: [[]] });
    expect(n(g, 'p1', 'trash')).toBe(1);
    expect(donOf(g, 'p2')).toMatchObject({ active: 10, rested: 0 });
  });

  it('with an empty hand the cost cannot be paid: no DON!! is rested', () => {
    const g = swing({ hand: [] });
    drive(g, 'p1');
    expect(donOf(g, 'p2')).toMatchObject({ active: 10, rested: 0 });
  });

  it("all the opponent's DON!! already rested: nothing more to rest (the cost may still be paid)", () => {
    const g = swing({}, { costArea: { active: 0, rested: 10 } });
    drive(g, 'p1');
    expect(donOf(g, 'p2')).toMatchObject({ active: 0, rested: 10 });
  });

  it('the attack goes on normally afterwards (Block Step follows)', () => {
    const g = swing();
    drive(g, 'p1', { picks: [['DON']] });
    expect(kind(g)).toBe('block');
    noDefence(g);
    expect(g.life('p2')).toBe(4); // 4000 does not beat the 5000 Leader
    expect(kind(g)).toBe('main');
  });

  it('it only works when attacking: just being on the field rests nothing', () => {
    const g = mine({ characters: [RAI], hand: [C.c1] });
    expect(donOf(g, 'p2')).toMatchObject({ active: 10, rested: 0 });
  });

  it('[Trigger]: the attacker has 3 or less Life, so it is played from Life', () => {
    const g = theirs({ life: [RAI, C.c1, C.c2, C.c3] }, { life: [C.c1, C.c2, C.c3] });
    hitAndTrigger(g, g.leader('p2'), g.leader('p1'), true);
    expect(zone(g, 'p1', 'characters')).toEqual([RAI]);
  });

  it('[Trigger]: the attacker has 4 Life, so it is not played', () => {
    const g = theirs({ life: [RAI, C.c1, C.c2, C.c3] }, {});
    hitAndTrigger(g, g.leader('p2'), g.leader('p1'), true);
    expect(zone(g, 'p1', 'characters')).toEqual([]);
  });
});
