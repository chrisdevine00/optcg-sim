/** ST37-017 I'm Gonna Defeat You!!!. */
import { describe, expect, it } from 'vitest';
import { expectDecision, pick, PLAIN_BLUE, play, V } from './helpers.ts';
import { char, CHOPPER, field, mine, offered, trig } from './helpers-st37.ts';

const ID = 'ST37-017';

describe("ST37-017 I'm Gonna Defeat You!!!", () => {
  const BIG12 = 'P-152';
  const main = (mineChars: string[]) => {
    const g = mine(
      { leader: PLAIN_BLUE, hand: [ID], characters: mineChars },
      { characters: [V.c7, BIG12] },
    );
    play(g, ID);
    return g;
  };
  it('[Main] with only {Alabasta} Characters, trashes up to 1 Character with 10000 base power or less', () => {
    const g = main([CHOPPER]);
    expect(offered(g)).toEqual([V.c7]);
    pick(g, [char(g, 'p2', V.c7)]);
    expect(field(g, 'p2')).toEqual([BIG12]);
  });
  it('QA: with no Characters it does nothing; nor with another type', () => {
    for (const chars of [[], [CHOPPER, V.c1]]) expectDecision(main(chars), 'main', 'p1');
  });
  it("[Trigger] -3000 power to up to 1 of the opponent's Leader or Characters during this turn", () => {
    const g = trig(ID, { leader: PLAIN_BLUE }, [V.c3]);
    g.act({ type: 'trigger', activate: true });
    pick(g, [g.leader('p2')]);
    expect(g.power(g.leader('p2'))).toBe(2000);
  });
});
