/**
 * OP02-087 Minotaur (Purple Character, cost 4, 5000, Counter +1000, types Impel Down / Jailer Beast).
 *
 * Card text: "[Double Attack] (This card deals 2 damage.) [On K.O.] If your Leader has the [Impel Down]
 * type, add up to 1 DON!! card from your DON!! deck and rest it."
 *
 * Rules: [Double Attack] makes a successful attack on a Leader deal 2 damage (CR 10-1-1). [On K.O.]
 * looks at the Leader only; "up to 1" lets the player add none (CR 8-4-4-1); the DON!! enters rested.
 */
import { describe, expect, it } from 'vitest';
import { act, attack, noDefence } from '../helpers.ts';
import {
  C,
  decisionKind,
  donOf,
  kind,
  LD,
  mine,
  OP,
  pickNumber,
  theirs,
} from './helpers-op02-ind-g4.ts';

const ME = OP.minotaur;

function koed(leader: string = LD.impel, p1 = {}) {
  const g = theirs(
    {
      characters: [{ card: ME, rested: true }],
      costArea: { active: 2, rested: 0 },
      donDeck: 8,
      ...p1,
    },
    { characters: [C.c4] },
    leader,
  );
  attack(g, g.find('p2', 'characters', C.c4), g.find('p1', 'characters', ME));
  act(g, { type: 'block', blocker: null });
  act(g, { type: 'endCounter' });
  return g;
}

describe('OP02-087 Minotaur: [Double Attack]', () => {
  it('has the [Double Attack] keyword', () => {
    const g = mine({ characters: [ME] });
    expect(g.card(g.find('p1', 'characters', ME)).keywords).toContain('Double Attack');
  });

  it('an unblocked attack on the Leader deals 2 damage', () => {
    const g = mine({ characters: [ME] });
    attack(g, g.find('p1', 'characters', ME), g.leader('p2'));
    noDefence(g);
    expect(g.life('p2')).toBe(2);
  });

  it('an attack on a Character is an ordinary battle: the Character is K.O.’d, no damage', () => {
    const g = mine({ characters: [ME] }, { characters: [{ card: C.c3, rested: true }] });
    attack(g, g.find('p1', 'characters', ME), g.find('p2', 'characters', C.c3));
    act(g, { type: 'block', blocker: null });
    act(g, { type: 'endCounter' });
    expect(g.zone('p2', 'characters')).toHaveLength(0);
    expect(g.life('p2')).toBe(4);
  });
});

describe('OP02-087 Minotaur: [On K.O.] with an [Impel Down] Leader, add up to 1 DON!! rested', () => {
  it('K.O.’d in battle: taking 1 adds a rested DON!! from the DON!! deck', () => {
    const g = koed();
    expect(kind(g)).toBe('choose');
    pickNumber(g, 1);
    expect(donOf(g, 'p1')).toMatchObject({ deck: 7, active: 2, rested: 1 });
  });

  it('"up to 1": the player may add none', () => {
    const g = koed();
    pickNumber(g, 0);
    expect(donOf(g, 'p1')).toMatchObject({ deck: 8, active: 2, rested: 0 });
  });

  it('with a non-[Impel Down] Leader nothing is added', () => {
    const g = koed(LD.purple);
    expect(decisionKind(g)).not.toBe('choose');
    expect(donOf(g, 'p1')).toMatchObject({ deck: 8, rested: 0 });
  });

  it('the condition looks at the Leader, not at other Characters: an [Impel Down] Character does not count', () => {
    const g = koed(LD.purple, { characters: [{ card: ME, rested: true }, OP.blugori] });
    expect(decisionKind(g)).not.toBe('choose');
    expect(donOf(g, 'p1').rested).toBe(0);
  });

  it('with an empty DON!! deck nothing can be added', () => {
    const g = koed(LD.impel, { costArea: { active: 10, rested: 0 }, donDeck: 0 });
    if (kind(g) === 'choose') pickNumber(g, 1);
    expect(donOf(g, 'p1')).toMatchObject({ deck: 0, active: 10, rested: 0 });
  });

  it('is not K.O.’d (survives a weaker attacker): no DON!! is added', () => {
    const g = theirs(
      { characters: [{ card: ME, rested: true }], costArea: { active: 2, rested: 0 }, donDeck: 8 },
      { characters: [C.c2] },
      LD.impel,
    );
    attack(g, g.find('p2', 'characters', C.c2), g.find('p1', 'characters', ME));
    act(g, { type: 'block', blocker: null });
    act(g, { type: 'endCounter' });
    expect(g.zone('p1', 'characters')).toHaveLength(1);
    expect(donOf(g, 'p1')).toMatchObject({ deck: 8, rested: 0 });
  });

  it('it has no [Blocker]: it cannot block an attack on the Leader', () => {
    const g = theirs({ characters: [ME] }, { characters: [C.c2] }, LD.impel);
    attack(g, g.find('p2', 'characters', C.c2), g.leader('p1'));
    expect(g.legal().some((a) => a.type === 'block' && a.blocker !== null)).toBe(false);
  });
});
