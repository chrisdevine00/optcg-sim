/**
 * P-025 Smoker (Black Character, cost 3, 5000, no Counter, Special, {Navy}).
 * "[DON!! x1] This Character cannot be K.O.'d in battle by Characters without the "Special" attribute."
 */
import { describe, expect, it } from 'vitest';
import {
  act,
  AT,
  at,
  atMain,
  chars,
  endBattle,
  LD,
  lightning,
  p2Attacks,
  pos,
} from './helpers-st0109-ind-g7.ts';

const S = 'P-025';

/** p2's `attacker` (active, turn 4) attacks p1's rested Smoker holding `don` DON!!. */
function defend(attacker: string, don: number, p2: Parameters<typeof pos>[1] = {}) {
  const g = pos(
    {
      characters: [{ card: S, rested: true, don }],
      costArea: { active: 10 - don, rested: 0 },
    },
    { characters: [attacker], ...p2 },
    'p2',
  );
  p2Attacks(g, at(g, 'p2', 'characters', attacker), at(g, 'p1', 'characters', S));
  endBattle(g);
  return g;
}

describe('P-025 Smoker', () => {
  it('1 DON!! given: a 7000 Character without Special (Strike) cannot K.O. it in battle', () => {
    const g = defend(AT.strike7000, 1);
    expect(chars(g, 'p1')).toEqual([S]);
    expect(g.eventsOfType('KO')).toHaveLength(0);
    expect(atMain(g, 'p2')).toBe(true);
  });

  it('a Wisdom 8000 Character (no Special) cannot K.O. it either', () => {
    const g = defend(AT.wisdom8000, 1);
    expect(chars(g, 'p1')).toEqual([S]);
  });

  it('a Special 7000 Character can K.O. it (6000 with the DON!!)', () => {
    const g = defend(AT.special7000, 1);
    expect(chars(g, 'p1')).toEqual([]);
    expect(g.zone('p1', 'trash').map((c) => c.card)).toEqual([S]);
  });

  it('no DON!! given: the protection is off and the Strike attacker K.O.s it', () => {
    const g = defend(AT.strike7000, 0);
    expect(chars(g, 'p1')).toEqual([]);
  });

  it('2 DON!! given (x1 is a minimum): still protected', () => {
    const g = defend(AT.strike7000, 2);
    expect(chars(g, 'p1')).toEqual([S]);
  });

  it('the protection covers K.O. by Characters only: an attacking Leader still K.O.s it', () => {
    // The opponent Leader is not a Character, so "by Characters without Special" does not cover it.
    const g = pos(
      { characters: [{ card: S, rested: true, don: 1 }], costArea: { active: 9, rested: 0 } },
      { leader: LD.luffy },
      'p2',
    );
    p2Attacks(g, g.leader('p2'), at(g, 'p1', 'characters', S));
    endBattle(g);
    expect(chars(g, 'p1')).toEqual([]);
  });

  it('it is not protected from an effect K.O. (OP09-077 Gum-Gum Lightning)', () => {
    const g = pos(
      { characters: [{ card: S, don: 1 }], costArea: { active: 9, rested: 0 } },
      { leader: LD.kaido, hand: ['OP09-077'] },
      'p2',
    );
    lightning(g, at(g, 'p1', 'characters', S));
    expect(chars(g, 'p1')).toEqual([]);
  });

  it('as the attacker: Smoker (6000) hitting a rested 8000 Character is not K.O.d and K.O.s nothing', () => {
    const g = pos(
      { characters: [{ card: S, don: 1 }], costArea: { active: 9, rested: 0 } },
      { characters: [{ card: AT.wisdom8000, rested: true }] },
    );
    act(g, {
      type: 'attack',
      attacker: at(g, 'p1', 'characters', S),
      target: at(g, 'p2', 'characters', AT.wisdom8000),
    });
    endBattle(g);
    expect(chars(g, 'p1')).toEqual([S]);
    expect(chars(g, 'p2')).toEqual([AT.wisdom8000]);
  });
});
