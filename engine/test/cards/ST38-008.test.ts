/** ST38-008 Mr.0(Crocodile). */
import { describe, expect, it } from 'vitest';
import { pick, PLAIN_BLUE, play, trash, V } from './helpers.ts';
import { char, field, koByBattle, mine, mode, MR9, offered, WEDNESDAY } from './helpers-st37.ts';

const ID = 'ST38-008';

describe('ST38-008 Mr.0(Crocodile)', () => {
  const start = () => {
    const g = mine(
      { leader: PLAIN_BLUE, hand: [ID], trash: [WEDNESDAY, 'ST38-013', V.c1] },
      { characters: [V.c5, V.c6] },
    );
    play(g, ID);
    return g;
  };
  it('[On Play] plays up to 1 Baroque Works Character with a cost of 5 or less from your trash', () => {
    const g = start();
    mode(g, 0);
    expect(offered(g)).toEqual([WEDNESDAY]);
    pick(g, [g.find('p1', 'trash', WEDNESDAY)]);
    expect(field(g, 'p1')).toContain(WEDNESDAY);
    expect(field(g, 'p2')).toEqual([V.c5, V.c6]);
  });
  it("or K.O.s up to 1 opponent's Character with a cost of 5 or less", () => {
    const g = start();
    mode(g, 1);
    expect(offered(g)).toEqual([V.c5]);
    pick(g, [char(g, 'p2', V.c5)]);
    expect(trash(g, 'p2')).toEqual([V.c5]);
  });
  it('[On K.O.] offers the same choice', () => {
    const g = koByBattle({ leader: PLAIN_BLUE, trash: [MR9] }, ID);
    mode(g, 0);
    // Cost 7: the K.O.'d Crocodile cannot bring himself back.
    expect(offered(g)).toEqual([MR9]);
    pick(g, [g.find('p1', 'trash', MR9)]);
    expect(field(g, 'p1')).toEqual([MR9]);
  });
});
