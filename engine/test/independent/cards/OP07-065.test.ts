/**
 * OP07-065 Gina (Character, Purple, cost 1, 0 power, Foxy Pirates).
 *
 * Card text (cards/data):
 *   "[On Play] If your Leader has the [Foxy Pirates] type and the number of DON!! cards on your field
 *    is equal to or less than the number on your opponent's field, add up to 1 DON!! card from your
 *    DON!! deck and set it as active."
 *
 * "DON!! cards on your field" = the cost area plus DON!! given to Leader and Characters.
 */
import { describe, expect, it } from 'vitest';
import { play } from '../helpers.ts';
import { donOf, myTurn, RED, settleYes } from './kit.ts';
import { LEAD, PURPLE, side, CARD } from './helpers-op07-ind-g1.ts';

const GINA = 'OP07-065';
const FOXY_LEADER = 'OP07-059';

function game(
  leader: string,
  mineActive: number,
  oppDon: { active: number; rested?: number },
  opp: Parameters<typeof side>[2] = {},
  mine: Parameters<typeof side>[2] = {},
) {
  return myTurn(
    side(leader, PURPLE, { hand: [GINA], costArea: { active: mineActive, rested: 0 }, ...mine }),
    side(LEAD.luffy, RED, {
      costArea: { active: oppDon.active, rested: oppDon.rested ?? 0 },
      ...opp,
    }),
  );
}

function playGina(g: ReturnType<typeof game>) {
  play(g, g.find('p1', 'hand', GINA));
  settleYes(g, 'p1');
}

describe('OP07-065 Gina: [On Play] Foxy Pirates Leader and my DON!! ≤ the opponent’s: add 1 DON!! active', () => {
  it('equal counts (1 vs 1): +1 active DON!! from the deck', () => {
    const g = game(FOXY_LEADER, 1, { active: 1 });
    playGina(g);
    // Mine: 1 rested (paid) + 1 new active = 2; deck 10-1-1 = 8.
    expect(donOf(g, 'p1')).toMatchObject({ active: 1, rested: 1, deck: 8 });
  });

  it('fewer DON!! than the opponent: it fires', () => {
    const g = game(FOXY_LEADER, 1, { active: 5 });
    playGina(g);
    expect(donOf(g, 'p1')).toMatchObject({ active: 1, rested: 1 });
  });

  it('more DON!! than the opponent (3 vs 1): nothing is added', () => {
    const g = game(FOXY_LEADER, 3, { active: 1 });
    playGina(g);
    expect(donOf(g, 'p1')).toMatchObject({ active: 2, rested: 1, deck: 7 });
  });

  it('a Leader without [Foxy Pirates]: nothing is added even with fewer DON!!', () => {
    const g = game(LEAD.shanks, 1, { active: 5 });
    playGina(g);
    expect(donOf(g, 'p1')).toMatchObject({ active: 0, rested: 1, deck: 9 });
  });

  it('the new DON!! is active, not rested', () => {
    const g = game(FOXY_LEADER, 1, { active: 1 });
    playGina(g);
    expect(donOf(g, 'p1').rested).toBe(1);
    expect(donOf(g, 'p1').active).toBe(1);
  });

  it('DON!! given to my cards counts as on my field: 1 rested + 1 given = 2 > opponent’s 1 → nothing', () => {
    const g = game(
      FOXY_LEADER,
      2,
      { active: 1 },
      {},
      { characters: [{ card: CARD.komei, don: 1 }] },
    );
    // Mine on field: 2 active (1 pays Gina) + 1 given = 3 > 1.
    playGina(g);
    expect(donOf(g, 'p1').deck).toBe(7);
  });

  it('the opponent’s given DON!! counts for them: 0 in cost area + 2 given ≥ my 1 → fires', () => {
    const g = game(FOXY_LEADER, 1, { active: 0 }, { characters: [{ card: VAN_SAI, don: 2 }] });
    playGina(g);
    expect(donOf(g, 'p1')).toMatchObject({ active: 1, rested: 1, deck: 8 });
  });

  it('with an empty DON!! deck nothing is added', () => {
    const g = game(FOXY_LEADER, 10, { active: 10 }, {}, { donDeck: 0 });
    playGina(g);
    expect(donOf(g, 'p1')).toMatchObject({ active: 9, rested: 1, deck: 0 });
  });

  it('Gina enters play with 0 power', () => {
    const g = game(FOXY_LEADER, 1, { active: 1 });
    playGina(g);
    expect(g.power(g.find('p1', 'characters', GINA))).toBe(0);
  });
});

const VAN_SAI = 'OP01-012';
