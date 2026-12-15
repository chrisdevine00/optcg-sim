/** ST37-016 You Still Don't Get It!!. */
import { describe, expect, it } from 'vitest';
import { expectDecision, pick, PLAIN_BLUE, play, trash, V } from './helpers.ts';
import { ALA_LEADER, char, counterWith, finishAttack, mine, offered } from './helpers-st37.ts';

const ID = 'ST37-016';

describe("ST37-016 You Still Don't Get It!!", () => {
  const main = (leader: string) => {
    const g = mine({ leader, hand: [ID] }, { characters: [V.c1, V.c2] });
    play(g, ID);
    return g;
  };
  it('[Main] with an {Alabasta} Leader, K.O.s up to 1 Character with 3000 base power or less', () => {
    const g = main(ALA_LEADER);
    expect(offered(g)).toEqual([V.c1]);
    pick(g, [char(g, 'p2', V.c1)]);
    expect(trash(g, 'p2')).toEqual([V.c1]);
  });
  it('[Main] with another Leader nothing is asked', () => {
    const g = main(PLAIN_BLUE);
    expectDecision(g, 'main', 'p1');
  });
  it('[Counter] your Leader gains +3000 power during this battle (no Leader type needed)', () => {
    const g = counterWith(ID, { leader: PLAIN_BLUE });
    expect(g.power(g.leader('p1'))).toBe(8000);
    finishAttack(g);
    expect(g.power(g.leader('p1'))).toBe(5000);
  });
});
