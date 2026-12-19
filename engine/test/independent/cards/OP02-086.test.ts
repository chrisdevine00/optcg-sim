/**
 * OP02-086 Minokoala (Purple Character, cost 4, 5000, Counter +1000, types Impel Down / Jailer Beast).
 *
 * Card text: "[Blocker] (After your opponent declares an attack, you may rest this card to make it the
 * new target of the attack.) [On K.O.] If your Leader has the [Impel Down] type, add up to 1 DON!!
 * card from your DON!! deck and rest it."
 *
 * Rules: [On K.O.] triggers when this Character is K.O.'d, in battle or otherwise. The condition looks
 * at the Leader only. "Up to 1" lets the player add none (CR 8-4-4-1); the DON!! enters rested.
 */
import { describe, expect, it } from 'vitest';
import { act, attack, blockers } from '../helpers.ts';
import {
  C,
  decisionKind,
  donOf,
  kind,
  LD,
  OP,
  pickNumber,
  sorted,
  theirs,
} from './helpers-op02-ind-g4.ts';

const ME = OP.minokoala;

/** p2's 6000 Character attacks p1's rested Minokoala and K.O.s it; p1's decision is then pending. */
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

describe('OP02-086 Minokoala: [Blocker]', () => {
  it('has [Blocker] and can be chosen to block an attack on the Leader', () => {
    const g = theirs({ characters: [ME] }, { characters: [C.c3] }, LD.impel);
    const m = g.find('p1', 'characters', ME);
    expect(g.card(m).keywords).toContain('Blocker');
    attack(g, g.find('p2', 'characters', C.c3), g.leader('p1'));
    expect(blockers(g)).toEqual([m]);
  });

  it('blocking an attack by a 3000-power Character: the attacker is stopped, Minokoala survives and rests', () => {
    const g = theirs({ characters: [ME] }, { characters: [C.c1] }, LD.impel);
    const m = g.find('p1', 'characters', ME);
    attack(g, g.find('p2', 'characters', C.c1), g.leader('p1'));
    act(g, { type: 'block', blocker: m });
    act(g, { type: 'endCounter' });
    expect(g.card(m).rested).toBe(true);
    expect(g.life('p1')).toBe(4);
    expect(donOf(g, 'p1').rested).toBe(0);
  });

  it('a rested Minokoala cannot block', () => {
    const g = theirs(
      { characters: [{ card: ME, rested: true }] },
      { characters: [C.c3] },
      LD.impel,
    );
    attack(g, g.find('p2', 'characters', C.c3), g.leader('p1'));
    expect(blockers(g)).toEqual([]);
  });
});

describe('OP02-086 Minokoala: [On K.O.] with an [Impel Down] Leader, add up to 1 DON!! rested', () => {
  it('K.O.’d in battle: asks how many (up to 1); taking 1 adds a rested DON!! from the DON!! deck', () => {
    const g = koed();
    expect(g.zone('p1', 'characters')).toHaveLength(0);
    expect(kind(g)).toBe('choose');
    pickNumber(g, 1);
    expect(donOf(g, 'p1')).toMatchObject({ deck: 7, active: 2, rested: 1 });
  });

  it('the added DON!! is rested, not active', () => {
    const g = koed();
    pickNumber(g, 1);
    expect(donOf(g, 'p1').active).toBe(2);
    expect(donOf(g, 'p1').rested).toBe(1);
  });

  it('"up to 1": the player may add none', () => {
    const g = koed();
    pickNumber(g, 0);
    expect(donOf(g, 'p1')).toMatchObject({ deck: 8, active: 2, rested: 0 });
  });

  it('K.O.’d while blocking: the [On K.O.] still happens', () => {
    const g = theirs(
      { characters: [ME], costArea: { active: 2, rested: 0 }, donDeck: 8 },
      { characters: [C.c4] },
      LD.impel,
    );
    attack(g, g.find('p2', 'characters', C.c4), g.leader('p1'));
    act(g, { type: 'block', blocker: g.find('p1', 'characters', ME) });
    act(g, { type: 'endCounter' });
    expect(sorted(g, 'p1', 'characters')).toEqual([]);
    pickNumber(g, 1);
    expect(donOf(g, 'p1')).toMatchObject({ deck: 7, rested: 1 });
  });

  it('with an empty DON!! deck nothing can be added', () => {
    const g = koed(LD.impel, { costArea: { active: 10, rested: 0 }, donDeck: 0 });
    if (kind(g) === 'choose') pickNumber(g, 1);
    expect(donOf(g, 'p1')).toMatchObject({ deck: 0, active: 10, rested: 0 });
  });

  it('an [Impel Down] Leader is required: with a non-[Impel Down] Leader nothing is added', () => {
    const g = koed(LD.purple);
    expect(decisionKind(g)).not.toBe('choose');
    expect(donOf(g, 'p1')).toMatchObject({ deck: 8, active: 2, rested: 0 });
  });

  it('the condition looks at the Leader, not at other Characters: an [Impel Down] Character does not count', () => {
    const g = koed(LD.purple, {
      characters: [{ card: ME, rested: true }, OP.blugori],
    });
    expect(decisionKind(g)).not.toBe('choose');
    expect(donOf(g, 'p1').rested).toBe(0);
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
});
