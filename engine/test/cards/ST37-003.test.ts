/** ST37-003 Sanji. */
import { describe, expect, it } from 'vitest';
import { expectDecision, pick, PLAIN_BLUE, play, V } from './helpers.ts';
import { ALA_LEADER, char, field, mine, offered } from './helpers-st37.ts';

const ID = 'ST37-003';

describe('ST37-003 Sanji', () => {
  const start = (leader: string) => {
    const g = mine({ leader, hand: [ID] }, { characters: [V.c2, V.c3] });
    play(g, ID);
    return g;
  };
  it("[On Play] with an {Alabasta} Leader, K.O.s up to 1 opponent's Character with 4000 base power or less", () => {
    const g = start(ALA_LEADER);
    expect(offered(g)).toEqual([V.c2]);
    pick(g, [char(g, 'p2', V.c2)]);
    expect(field(g, 'p2')).toEqual([V.c3]);
  });
  it('reads base power: a 5000 Character lowered to 4000 is not a target', () => {
    const g = mine(
      { leader: ALA_LEADER, hand: ['ST37-006', ID], costArea: { active: 10, rested: 0 } },
      { characters: [V.c3] },
    );
    play(g, 'ST37-006');
    pick(g, [char(g, 'p2', V.c3)]);
    expect(g.power(char(g, 'p2', V.c3))).toBe(2000);
    play(g, ID);
    expect(offered(g)).toEqual([]);
  });
  it('with another Leader nothing is asked', () => {
    const g = start(PLAIN_BLUE);
    expectDecision(g, 'main', 'p1');
    expect(field(g, 'p2')).toEqual([V.c2, V.c3]);
  });
});
