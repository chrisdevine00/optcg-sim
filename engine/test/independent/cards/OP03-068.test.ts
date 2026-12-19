/**
 * OP03-068 Minozebra (Purple Character, cost 4, 5000, Counter +1000, {Impel Down}/{Jailer Beast}).
 * "[Banish] (When this card deals damage, the target card is trashed without activating its Trigger.)
 * [On K.O.] If your Leader has the [Impel Down] type, add up to 1 DON!! card from your DON!! deck and
 * rest it."
 */
import { describe, expect, it } from 'vitest';
import {
  act,
  addDonCount,
  charIds,
  donOf,
  handIds,
  kind,
  koByEffect,
  LD,
  lifeIds,
  mine,
  pass,
  SC,
  theirs,
  trashIds,
} from './helpers-op03-ind-g3.ts';

const ME = 'OP03-068';
const TRIG = SC.trigDraw;
const koGame = (leader: string, active = 5) =>
  theirs(
    { characters: [ME], costArea: { active, rested: 0 } },
    { hand: [SC.koEvent], costArea: { active: 5, rested: 0 } },
    leader,
  );

describe('OP03-068 Minozebra [Banish]', () => {
  it('has [Banish]', () => {
    const g = mine({ characters: [ME] });
    expect(g.card(g.find('p1', 'characters', ME)).keywords).toContain('Banish');
  });

  it('when it damages the Leader the Life card is trashed and its [Trigger] is not offered', () => {
    const g = mine({ characters: [ME] }, { life: [TRIG, SC.c1, SC.c1, SC.c1] });
    act(g, { type: 'attack', attacker: g.find('p1', 'characters', ME), target: g.leader('p2') });
    pass(g);
    expect(kind(g)).toBe('main');
    expect(lifeIds(g, 'p2')).toHaveLength(3);
    expect(trashIds(g, 'p2')).toEqual([TRIG]);
    expect(handIds(g, 'p2')).toEqual([]);
  });
});

describe('OP03-068 Minozebra [On K.O.]', () => {
  it('K.O.d by an effect with an [Impel Down] Leader: 1 DON!! is added from the DON!! deck, rested', () => {
    const g = koGame(LD.impel);
    koByEffect(g, g.find('p1', 'characters', ME));
    addDonCount(g, 1);
    expect(charIds(g)).toEqual([]);
    expect(donOf(g, 'p1')).toMatchObject({ active: 5, rested: 1, deck: 4 });
  });

  it('K.O.d in battle: the same DON!! is added', () => {
    const g = theirs(
      { characters: [{ card: ME, rested: true }], costArea: { active: 5, rested: 0 } },
      { characters: [SC.c4] },
      LD.impel,
    );
    act(g, {
      type: 'attack',
      attacker: g.find('p2', 'characters', SC.c4),
      target: g.find('p1', 'characters', ME),
    });
    act(g, { type: 'block', blocker: null });
    act(g, { type: 'endCounter' });
    addDonCount(g, 1);
    expect(charIds(g)).toEqual([]);
    expect(donOf(g, 'p1')).toMatchObject({ rested: 1, deck: 4 });
  });

  it('"up to 1": the player may add none', () => {
    const g = koGame(LD.impel);
    koByEffect(g, g.find('p1', 'characters', ME));
    addDonCount(g, 0);
    expect(donOf(g, 'p1')).toMatchObject({ rested: 0, deck: 5 });
  });

  it('a Leader without the [Impel Down] type: no DON!! is added', () => {
    const g = koGame(LD.purple);
    koByEffect(g, g.find('p1', 'characters', ME));
    addDonCount(g, 1);
    expect(donOf(g, 'p1')).toMatchObject({ rested: 0, deck: 5 });
    expect(trashIds(g)).toEqual([ME]);
  });

  it('a [Galley-La Company] Leader is not [Impel Down]: no DON!! is added', () => {
    const g = koGame(LD.ws);
    koByEffect(g, g.find('p1', 'characters', ME));
    addDonCount(g, 1);
    expect(donOf(g, 'p1').deck).toBe(5);
  });

  it('with an empty DON!! deck nothing is added', () => {
    const g = koGame(LD.impel, 10);
    koByEffect(g, g.find('p1', 'characters', ME));
    addDonCount(g, 1);
    expect(donOf(g, 'p1')).toMatchObject({ active: 10, rested: 0, deck: 0 });
  });

  it('no DON!! is added while Minozebra is simply on the field', () => {
    const g = koGame(LD.impel);
    expect(donOf(g, 'p1')).toMatchObject({ rested: 0, deck: 5 });
  });
});
