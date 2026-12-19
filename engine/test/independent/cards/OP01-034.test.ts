/**
 * OP01-034 Inuarashi (Green Character, cost 3, 4000, Counter +1000, Slash, {Former Whitebeard Pirates}/{Land of Wano}/{Minks}/{The Akazaya Nine}).
 * "[DON!! x2] [When Attacking] Set up to 1 of your DON!! cards as active."
 */
import { describe, expect, it } from 'vitest';
import { at, attack, donOf, endBattle, kind, NF, pos, run } from './helpers-op01-ind-g2.ts';

const I = 'OP01-034';

/** Inuarashi with `don` DON!! given; the cost area has `active` active and `rested` rested DON!!. */
function swing(don: number, active: number, rested: number, p2chars: string[] = []) {
  const g = pos(
    { characters: [{ card: I, don }], costArea: { active, rested } },
    { characters: p2chars },
  );
  attack(g, at(g, 'p1', 'characters', I), g.leader('p2'));
  run(g, { max: 4 });
  return g;
}

describe('OP01-034 Inuarashi', () => {
  it('with 2 DON!! given, attacking sets 1 rested DON!! active', () => {
    const g = swing(2, 3, 5);
    expect(donOf(g, 'p1')).toMatchObject({ active: 4, rested: 4 });
  });

  it('with only 1 DON!! given the effect does not fire', () => {
    const g = swing(1, 3, 6);
    expect(donOf(g, 'p1')).toMatchObject({ active: 3, rested: 6 });
  });

  it('with no DON!! given the effect does not fire', () => {
    const g = swing(0, 3, 7);
    expect(donOf(g, 'p1')).toMatchObject({ active: 3, rested: 7 });
  });

  it('[DON!! x2] means 2 or more: 3 DON!! given also fires', () => {
    const g = swing(3, 3, 4);
    expect(donOf(g, 'p1')).toMatchObject({ active: 4, rested: 3 });
  });

  it('"up to 1": only one DON!! becomes active, even with many rested', () => {
    const g = swing(2, 0, 8);
    expect(donOf(g, 'p1')).toMatchObject({ active: 1, rested: 7 });
  });

  it('with no rested DON!! in the cost area the attack goes on and nothing changes', () => {
    const g = swing(2, 8, 0);
    expect(donOf(g, 'p1')).toMatchObject({ active: 8, rested: 0 });
    expect(['block', 'counter']).toContain(kind(g));
  });

  it('it fires when attacking a rested Character as well (not only the Leader)', () => {
    const g = pos(
      { characters: [{ card: I, don: 2 }], costArea: { active: 2, rested: 6 } },
      { characters: [{ card: NF.p3000, rested: true }] },
    );
    attack(g, at(g, 'p1', 'characters', I), at(g, 'p2', 'characters', NF.p3000));
    run(g, { max: 4 });
    expect(donOf(g, 'p1')).toMatchObject({ active: 3, rested: 5 });
  });

  it('the DON!! set active can be used again straight after the battle (it pays for a card in hand)', () => {
    const g = pos({
      characters: [{ card: I, don: 2 }],
      costArea: { active: 0, rested: 8 },
      hand: [NF.p3000],
    });
    attack(g, at(g, 'p1', 'characters', I), g.leader('p2'));
    run(g, { max: 4 });
    endBattle(g);
    expect(donOf(g, 'p1').active).toBe(1);
    expect(g.legal().some((a) => a.type === 'playCard')).toBe(true);
  });

  it('the DON!! given to Inuarashi stay given (they are not what gets set active)', () => {
    const g = swing(2, 3, 5);
    expect(g.card(at(g, 'p1', 'characters', I)).don).toBe(2);
  });
});
