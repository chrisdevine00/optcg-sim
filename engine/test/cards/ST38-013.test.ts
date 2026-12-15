/** ST38-013 Mr.5(Gem). */
import { describe, expect, it } from 'vitest';
import {
  expectDecision,
  hand,
  pick,
  PLAIN_BLUE,
  PLAIN_PURPLE,
  play,
  times,
  trash,
  V,
} from './helpers.ts';
import { BW_LEADER, char, koByBattle, mine, offered } from './helpers-st37.ts';

const ID = 'ST38-013';

describe('ST38-013 Mr.5(Gem)', () => {
  const start = (leader: string, theirs: string[]) => {
    const g = mine({ leader, hand: [ID] }, { characters: theirs });
    play(g, ID);
    return g;
  };
  it('[On Play] with a Baroque Works Leader against 2 Characters of base cost 4 or more, K.O.s up to 1 with a cost of 5 or less', () => {
    const g = start(BW_LEADER, [V.c4, V.c6, V.c1]);
    expect(offered(g)).toEqual([V.c1, V.c4].sort());
    pick(g, [char(g, 'p2', V.c4)]);
    expect(trash(g, 'p2')).toEqual([V.c4]);
  });
  it('does nothing against only 1 such Character, or with another Leader', () => {
    expectDecision(start(BW_LEADER, [V.c4, V.c3, V.c1]), 'main', 'p1');
    expectDecision(start(PLAIN_PURPLE, [V.c4, V.c6]), 'main', 'p1');
  });
  it('QA: [On K.O.] an opponent with 6 cards in hand chooses and trashes 2; with 5, none', () => {
    const g = koByBattle({ leader: PLAIN_BLUE }, ID, { hand: times(6, V.c1) });
    expectDecision(g, 'choose', 'p2');
    pick(
      g,
      g
        .zone('p2', 'hand')
        .slice(0, 2)
        .map((c) => c.instance),
    );
    expect(hand(g, 'p2')).toHaveLength(4);
    expectDecision(koByBattle({ leader: PLAIN_BLUE }, ID, { hand: times(5, V.c1) }), 'main', 'p2');
  });
});
