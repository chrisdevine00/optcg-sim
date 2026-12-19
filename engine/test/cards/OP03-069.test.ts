/** OP03-069 Minorhinoceros. */
import { describe, expect, it } from 'vitest';
import { expectDecision, hand, pick, trash, V } from './helpers.ts';
import { koBy, mk, ID_LEADER, RED_LEADER } from './helpers-op03g3.ts';

const ID = 'OP03-069';
const board = (leader: string) => mk({ leader, characters: [ID], hand: [V.c1, V.c2] });

describe('OP03-069 Minorhinoceros', () => {
  it('[On K.O.] with an {Impel Down} Leader: draws 2 cards, then trashes 1 card from your hand', () => {
    const g = board(ID_LEADER);
    koBy(g, 'p1', ID, 'p2');
    expectDecision(g, 'choose', 'p1');
    expect(hand(g, 'p1')).toHaveLength(4); // 2 drawn already
    pick(g, [g.find('p1', 'hand', V.c1)]);
    expect(hand(g, 'p1')).toHaveLength(3);
    expect(trash(g, 'p1')).toEqual(expect.arrayContaining([V.c1, ID]));
    expect(g.zone('p1', 'deck')).toHaveLength(8);
  });

  it('the trashed card may be one just drawn', () => {
    const g = board(ID_LEADER);
    koBy(g, 'p1', ID, 'p2');
    pick(g, [g.find('p1', 'hand', 'OP02-060')]);
    expect(trash(g, 'p1')).toEqual(expect.arrayContaining(['OP02-060']));
    expect(hand(g, 'p1')).toEqual([V.c1, V.c2, 'OP02-060']);
  });

  it('a Leader without the {Impel Down} type draws nothing', () => {
    const g = board(RED_LEADER);
    koBy(g, 'p1', ID, 'p2');
    expect(hand(g, 'p1')).toHaveLength(2);
    expectDecision(g, 'main', 'p1');
  });

  it('fires when K.O.’d by your own effect too', () => {
    const g = board(ID_LEADER);
    koBy(g, 'p1', ID, 'p1');
    expectDecision(g, 'choose', 'p1');
    expect(hand(g, 'p1')).toHaveLength(4);
  });
});
