/**
 * P-019 Bepo (Red Character, cost 3, 2000, Counter +2000, {FILM}/{Heart Pirates}/{Minks}).
 * "[DON!! x1] [When Attacking] K.O. up to 1 of your opponent's Characters with 3000 power or less."
 */
import { describe, expect, it } from 'vitest';
import {
  at,
  attackLeader,
  choose,
  chooseNone,
  endBattle,
  kind,
  offered,
  pos,
  PW,
  VN,
} from './helpers-st0109-ind-g7.ts';

const BEPO = 'P-019';

function swing(don: number, others: string[] = [], p2: Parameters<typeof pos>[1] = {}) {
  const g = pos(
    { characters: [{ card: BEPO, don }, ...others], costArea: { active: 10 - don, rested: 0 } },
    p2,
  );
  attackLeader(g, at(g, 'p1', 'characters', BEPO));
  return g;
}

describe('P-019 Bepo', () => {
  it('with 1 DON!! given, offers opponent Characters with 3000 power or less (3000 yes, 4000 no)', () => {
    const g = swing(1, [], { characters: [VN.mohji, VN.c2, PW.p2000] });
    expect(kind(g)).toBe('choose');
    expect(offered(g)).toEqual([PW.p2000, VN.mohji].sort());
  });

  it('K.O.s the chosen Character (3000 boundary) and the battle goes on', () => {
    const g = swing(1, [], { characters: [VN.mohji, VN.c2] });
    choose(g, [at(g, 'p2', 'characters', VN.mohji)]);
    expect(g.zone('p2', 'characters').map((c) => c.card)).toEqual([VN.c2]);
    expect(g.zone('p2', 'trash').map((c) => c.card)).toEqual([VN.mohji]);
    expect(kind(g)).toBe('block');
  });

  it('"up to 1": may choose nothing', () => {
    const g = swing(1, [], { characters: [VN.mohji] });
    chooseNone(g);
    expect(g.zone('p2', 'characters')).toHaveLength(1);
  });

  it('no DON!! given: nothing happens when attacking', () => {
    const g = swing(0, [], { characters: [VN.mohji] });
    expect(kind(g)).toBe('block');
    endBattle(g);
    expect(g.zone('p2', 'characters')).toHaveLength(1);
  });

  it('2 DON!! given (x1 is a minimum): still works', () => {
    const g = swing(2, [], { characters: [VN.mohji] });
    expect(kind(g)).toBe('choose');
    choose(g, [at(g, 'p2', 'characters', VN.mohji)]);
    expect(g.zone('p2', 'characters')).toHaveLength(0);
  });

  it('only opponent Characters: its own side and both Leaders are never offered', () => {
    const g = swing(1, [VN.mohji], { characters: [VN.mohji] });
    expect(offered(g)).toEqual([VN.mohji]);
    choose(g, [at(g, 'p2', 'characters', VN.mohji)]);
    expect(
      g
        .zone('p1', 'characters')
        .map((c) => c.card)
        .sort(),
    ).toEqual([BEPO, VN.mohji].sort());
  });

  it('a rested opponent Character with 3000 or less can be K.O.d too', () => {
    const g = swing(1, [], { characters: [{ card: VN.mohji, rested: true }] });
    expect(offered(g)).toEqual([VN.mohji]);
  });

  it('no valid target (only 4000 power): nothing is asked, the attack proceeds', () => {
    const g = swing(1, [], { characters: [VN.c2] });
    expect(kind(g)).toBe('block');
  });
});
