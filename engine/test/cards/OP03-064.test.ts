/** OP03-064 Tilestone. */
import { describe, expect, it } from 'vitest';
import { addMost, don, expectDecision, option } from './helpers.ts';
import { ca, inert, koBy, mk, RED_LEADER, WS_LEADER } from './helpers-op03g3.ts';

const ID = 'OP03-064';
const board = (leader: string) => inert(mk({ leader, characters: [ID], costArea: ca(3) }));

describe('OP03-064 Tilestone', () => {
  it('[On K.O.] with a {Galley-La Company} Leader: adds 1 DON!! from the DON!! deck, rested', () => {
    const g = board(WS_LEADER);
    koBy(g, 'p1', ID, 'p2');
    addMost(g);
    expect(don(g, 'p1')).toMatchObject({ active: 3, rested: 1, deck: 6 });
  });

  it('"up to 1": the DON!! may be left in the deck', () => {
    const g = board(WS_LEADER);
    koBy(g, 'p1', ID, 'p2');
    option(g, '0');
    expect(don(g, 'p1')).toMatchObject({ active: 3, rested: 0, deck: 7 });
  });

  it('a Leader without the {Galley-La Company} type adds nothing', () => {
    const g = board(RED_LEADER);
    koBy(g, 'p1', ID, 'p2');
    expect(don(g, 'p1')).toMatchObject({ active: 3, rested: 0 });
    expectDecision(g, 'main', 'p1');
  });
});
