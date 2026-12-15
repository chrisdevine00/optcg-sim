/** P-118 Lilith. */
import { describe, expect, it } from 'vitest';
import { expectDecision, pick, PLAIN_BLUE, play, V } from './helpers.ts';
import { field, mine, offered } from './helpers-st37.ts';

const ID = 'P-118';

describe('P-118 Lilith', () => {
  const EGGHEAD = 'EB04-001';
  /** {Egghead} vanilla cost 5; {Egghead} vanilla cost 6; a cost 4 Character with a [Trigger] and no {Egghead}. */
  const EGG5 = 'ST29-010';
  const EGG6 = 'ST29-006';
  const start = (leader: string) => {
    const g = mine({ leader, hand: [ID, EGG5, EGG6, 'P-155', V.c1, 'ST37-017'] });
    play(g, ID);
    return g;
  };
  it('[On Play] with an {Egghead} Leader plays an {Egghead} Character or one with a [Trigger], cost 5 or less', () => {
    const g = start(EGGHEAD);
    expect(offered(g)).toEqual([EGG5, 'P-155'].sort());
    pick(g, [g.find('p1', 'hand', 'P-155')]);
    expect(field(g, 'p1')).toEqual([ID, 'P-155']);
  });
  it('with another Leader nothing is asked', () => {
    expectDecision(start(PLAIN_BLUE), 'main', 'p1');
  });
});
