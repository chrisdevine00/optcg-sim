/** EB01-036 Minochihuahua. */
import { describe, expect, it } from 'vitest';
import { addMost, don, expectDecision, option, play, V } from './helpers.ts';
import { koBy } from './helpers-w3s.ts';
import { BW_LEADER, canAttack, ID_LEADER, mk, RED_LEADER } from './helpers-eb01g2.ts';

const ID = 'EB01-036';
const board = (leader: string) => ({
  leader,
  characters: [ID],
  costArea: { active: 3, rested: 0 },
  donDeck: 7,
});

describe('EB01-036 Minochihuahua', () => {
  it('has [Rush]: it can attack on the turn it is played', () => {
    const g = mk({ leader: RED_LEADER, hand: [ID] }, { characters: [V.c2] });
    const id = play(g, ID);
    expect(g.card(id).keywords).toContain('Rush');
    expect(canAttack(g, id, g.leader('p2'))).toBe(true);
  });

  it('[On K.O.] {Impel Down} Leader: adds 1 DON!! from the deck, rested', () => {
    const g = mk(board(ID_LEADER));
    koBy(g, 'p1', ID, 'p2');
    addMost(g);
    expect(don(g, 'p1')).toMatchObject({ active: 3, rested: 1 });
  });

  it('"up to 1": the DON!! may be left in the deck', () => {
    const g = mk(board(ID_LEADER));
    koBy(g, 'p1', ID, 'p2');
    option(g, '0');
    expect(don(g, 'p1')).toMatchObject({ active: 3, rested: 0 });
  });

  it('a Leader without the {Impel Down} type (Baroque Works included, the type fix) adds nothing', () => {
    for (const leader of [RED_LEADER, BW_LEADER]) {
      const g = mk(board(leader));
      koBy(g, 'p1', ID, 'p2');
      expect(don(g, 'p1')).toMatchObject({ active: 3, rested: 0 });
      expectDecision(g, 'main', 'p1');
    }
  });

  it("fires on a K.O. by the opponent in either way (here by effect, on the opponent's turn too)", () => {
    const g = mk(board(ID_LEADER));
    koBy(g, 'p1', ID, 'p1');
    addMost(g);
    expect(don(g, 'p1').rested).toBe(1);
  });
});
