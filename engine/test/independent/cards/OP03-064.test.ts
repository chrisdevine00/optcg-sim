/**
 * OP03-064 Tilestone (Purple Character, cost 5, 6000, Counter +1000, {Galley-La Company}/{Water Seven}).
 * "[On K.O.] If your Leader has the [Galley-La Company] type, add up to 1 DON!! card from your DON!! deck
 * and rest it."
 */
import { describe, expect, it } from 'vitest';
import {
  act,
  addDonCount,
  charIds,
  decision,
  donOf,
  kind,
  LD,
  pass,
  SC,
  theirs,
  trashIds,
} from './helpers-op03-ind-g3.ts';

const ME = 'OP03-064';
/** p2's Hajrudin (cost 4, 6000) attacks the rested Tilestone (6000): it is K.O.d. */
const koInBattle = (leader: string, active = 5) => {
  const g = theirs(
    { characters: [{ card: ME, rested: true }], costArea: { active, rested: 0 } },
    { characters: [SC.c4] },
    leader,
  );
  act(g, {
    type: 'attack',
    attacker: g.find('p2', 'characters', SC.c4),
    target: g.find('p1', 'characters', ME),
  });
  act(g, { type: 'block', blocker: null });
  act(g, { type: 'endCounter' });
  return g;
};

describe('OP03-064 Tilestone', () => {
  it('K.O.d in battle with a [Galley-La Company] Leader: 1 DON!! is added from the DON!! deck, rested', () => {
    const g = koInBattle(LD.ws);
    expect(charIds(g)).toEqual([]);
    expect(trashIds(g)).toEqual([ME]);
    addDonCount(g, 1);
    expect(donOf(g, 'p1')).toMatchObject({ active: 5, rested: 1, deck: 4 });
  });

  it('the added DON!! is rested, not active', () => {
    const g = koInBattle(LD.ws);
    addDonCount(g, 1);
    expect(donOf(g, 'p1').active).toBe(5);
    expect(donOf(g, 'p1').rested).toBe(1);
  });

  it('"up to 1": the player may add none', () => {
    const g = koInBattle(LD.ws);
    addDonCount(g, 0);
    expect(donOf(g, 'p1')).toMatchObject({ active: 5, rested: 0, deck: 5 });
  });

  it('a Leader without the [Galley-La Company] type: no DON!! is added', () => {
    const g = koInBattle(LD.purple);
    addDonCount(g, 1);
    expect(donOf(g, 'p1')).toMatchObject({ active: 5, rested: 0, deck: 5 });
    expect(trashIds(g)).toEqual([ME]);
  });

  it('an [Impel Down] Leader is not [Galley-La Company] either', () => {
    const g = koInBattle(LD.impel);
    addDonCount(g, 1);
    expect(donOf(g, 'p1').deck).toBe(5);
  });

  it('with an empty DON!! deck nothing can be added and nothing breaks', () => {
    const g = koInBattle(LD.ws, 10);
    addDonCount(g, 1);
    expect(donOf(g, 'p1')).toMatchObject({ active: 10, rested: 0, deck: 0 });
    expect(trashIds(g)).toEqual([ME]);
  });

  it('only my DON!! deck is used: the opponent gains no DON!!', () => {
    const g = koInBattle(LD.ws);
    addDonCount(g, 1);
    expect(donOf(g, 'p2')).toMatchObject({ active: 0, rested: 0, deck: 10 });
  });

  it("after the effect the game returns to the opponent's Main Phase", () => {
    const g = koInBattle(LD.ws);
    addDonCount(g, 1);
    pass(g);
    expect(kind(g)).toBe('main');
    expect(decision(g)?.player).toBe('p2');
  });

  it('Tilestone surviving the battle (not K.O.d) adds nothing', () => {
    const g = theirs(
      { characters: [{ card: ME, rested: true }], costArea: { active: 5, rested: 0 } },
      { characters: [SC.c3] },
      LD.ws,
    );
    act(g, {
      type: 'attack',
      attacker: g.find('p2', 'characters', SC.c3),
      target: g.find('p1', 'characters', ME),
    });
    act(g, { type: 'block', blocker: null });
    act(g, { type: 'endCounter' });
    expect(charIds(g)).toEqual([ME]);
    expect(donOf(g, 'p1')).toMatchObject({ rested: 0, deck: 5 });
  });
});
