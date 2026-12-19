/**
 * OP03-067 Peepley Lulu (Purple Character, cost 5, 5000, Counter +1000, {Galley-La Company}/{Water Seven}).
 * "[DON!! x1] [When Attacking] If your Leader has the [Galley-La Company] type, add up to 1 DON!! card
 * from your DON!! deck and rest it."
 */
import { describe, expect, it } from 'vitest';
import { act, addDonCount, decision, donOf, kind, LD, mine } from './helpers-op03-ind-g3.ts';

const ME = 'OP03-067';
/** Lulu with `don` DON!! given, 5 active DON!! in the cost area (5 left in the DON!! deck minus those given). */
const game = (leader: string = LD.ws, don = 1, active = 5) =>
  mine({ characters: [{ card: ME, don }], costArea: { active, rested: 0 } }, {}, leader);
const attack = (g: ReturnType<typeof game>) =>
  act(g, { type: 'attack', attacker: g.find('p1', 'characters', ME), target: g.leader('p2') });

describe('OP03-067 Peepley Lulu', () => {
  it('[DON!! x1] with 1 DON!! given and a [Galley-La Company] Leader: 1 DON!! is added, rested', () => {
    const g = game();
    const before = donOf(g, 'p1');
    attack(g);
    addDonCount(g, 1);
    const after = donOf(g, 'p1');
    expect(after.rested).toBe(before.rested + 1);
    expect(after.deck).toBe(before.deck - 1);
    expect(after.active).toBe(before.active);
  });

  it('the added DON!! is rested, never active', () => {
    const g = game();
    attack(g);
    addDonCount(g, 1);
    expect(donOf(g, 'p1').active).toBe(5);
  });

  it('no DON!! given to Lulu: the [DON!! x1] condition is not met and nothing is added', () => {
    const g = game(LD.ws, 0);
    const before = donOf(g, 'p1');
    attack(g);
    addDonCount(g, 1);
    expect(donOf(g, 'p1')).toMatchObject({ deck: before.deck, rested: before.rested });
  });

  it('2 DON!! given still satisfies [DON!! x1]: exactly 1 DON!! is added (not 2)', () => {
    const g = game(LD.ws, 2);
    const before = donOf(g, 'p1');
    attack(g);
    addDonCount(g, 1);
    expect(donOf(g, 'p1').deck).toBe(before.deck - 1);
  });

  it('a Leader without the [Galley-La Company] type: no DON!! is added', () => {
    const g = game(LD.purple);
    const before = donOf(g, 'p1');
    attack(g);
    addDonCount(g, 1);
    expect(donOf(g, 'p1').deck).toBe(before.deck);
  });

  it('an [Impel Down] Leader is not [Galley-La Company]: no DON!! is added', () => {
    const g = game(LD.impel);
    const before = donOf(g, 'p1');
    attack(g);
    addDonCount(g, 1);
    expect(donOf(g, 'p1').deck).toBe(before.deck);
  });

  it('"up to 1": the player may add none', () => {
    const g = game();
    const before = donOf(g, 'p1');
    attack(g);
    addDonCount(g, 0);
    expect(donOf(g, 'p1').deck).toBe(before.deck);
    expect(donOf(g, 'p1').rested).toBe(before.rested);
  });

  it('with an empty DON!! deck nothing is added and the attack goes on', () => {
    const g = game(LD.ws, 1, 9);
    attack(g);
    addDonCount(g, 1);
    expect(donOf(g, 'p1').deck).toBe(0);
    expect(kind(g)).toBe('block');
    expect(decision(g)?.player).toBe('p2');
  });

  it('it is a [When Attacking] effect: nothing is added merely by having DON!! given', () => {
    const g = game();
    const before = donOf(g, 'p1');
    expect(kind(g)).toBe('main');
    expect(donOf(g, 'p1').deck).toBe(before.deck);
  });
});
