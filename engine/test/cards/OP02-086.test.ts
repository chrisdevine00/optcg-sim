/** OP02-086 Minokoala. */
import { describe, expect, it } from 'vitest';
import { addMost, don, expectDecision, option, play, V } from './helpers.ts';
import { koBy } from './helpers-w3s.ts';
import { BW_LEADER, canAttack, ID_LEADER, mk, RED_LEADER } from './helpers-eb01g2.ts';

const ID = 'OP02-086';
const board = (leader: string) => ({
  leader,
  characters: [ID],
  costArea: { active: 3, rested: 0 },
  donDeck: 7,
});

describe('OP02-086 Minokoala', () => {
  it('has [Blocker] and may block', () => {
    const g = mk({ leader: RED_LEADER, hand: [ID] }, { characters: [V.c2] });
    const id = play(g, ID);
    expect(g.card(id).keywords).toContain('Blocker');
    expect(canAttack(g, id, g.leader('p2'))).toBe(false); // no Rush
  });

  it('[On K.O.] {Impel Down} Leader: adds 1 DON!! from the deck, rested', () => {
    const g = mk(board(ID_LEADER));
    koBy(g, 'p1', ID, 'p2');
    addMost(g);
    expect(don(g, 'p1')).toMatchObject({ active: 3, rested: 1, deck: 6 });
  });

  it('"up to 1": the DON!! may be left in the deck', () => {
    const g = mk(board(ID_LEADER));
    koBy(g, 'p1', ID, 'p2');
    option(g, '0');
    expect(don(g, 'p1')).toMatchObject({ active: 3, rested: 0 });
  });

  it('a Leader without the {Impel Down} type adds nothing', () => {
    for (const leader of [RED_LEADER, BW_LEADER]) {
      const g = mk(board(leader));
      koBy(g, 'p1', ID, 'p2');
      expect(don(g, 'p1')).toMatchObject({ active: 3, rested: 0 });
      expectDecision(g, 'main', 'p1');
    }
  });
});
