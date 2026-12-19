/**
 * OP07-066 Tony Tony.Chopper (Character, Purple, cost 2, 0 power, Animal / Foxy Pirates).
 *
 * Card text (cards/data):
 *   "[Blocker] (After your opponent declares an attack, you may rest this card to make it the new
 *    target of the attack.) [On Play] If the number of DON!! cards on your field is equal to or less
 *    than the number on your opponent's field, add up to 1 DON!! card from your DON!! deck and rest it."
 */
import { describe, expect, it } from 'vitest';
import { attack, blockers, play } from '../helpers.ts';
import { donOf, myTurn, RED, settleYes, theirTurn, VAN } from './kit.ts';
import { CARD, LEAD, PURPLE, side } from './helpers-op07-ind-g1.ts';

const CHOPPER = 'OP07-066';

function game(
  mineActive: number,
  oppActive: number,
  leader: string = LEAD.shanks,
  mine: Parameters<typeof side>[2] = {},
  opp: Parameters<typeof side>[2] = {},
) {
  return myTurn(
    side(leader, PURPLE, { hand: [CHOPPER], costArea: { active: mineActive, rested: 0 }, ...mine }),
    side(LEAD.luffy, RED, { costArea: { active: oppActive, rested: 0 }, ...opp }),
  );
}

function playChopper(g: ReturnType<typeof game>) {
  play(g, g.find('p1', 'hand', CHOPPER));
  settleYes(g, 'p1');
}

describe('OP07-066 Tony Tony.Chopper: [Blocker]; [On Play] my DON!! ≤ the opponent’s: add 1 DON!! rested', () => {
  it('happy path: equal counts (2 vs 2) → +1 rested DON!!', () => {
    const g = game(2, 2);
    playChopper(g);
    expect(donOf(g, 'p1')).toMatchObject({ active: 0, rested: 3, deck: 7 });
  });

  it('fewer DON!! than the opponent → it fires', () => {
    const g = game(2, 6);
    playChopper(g);
    expect(donOf(g, 'p1').rested).toBe(3);
  });

  it('more DON!! than the opponent (4 vs 1) → nothing is added', () => {
    const g = game(4, 1);
    playChopper(g);
    expect(donOf(g, 'p1')).toMatchObject({ active: 2, rested: 2, deck: 6 });
  });

  it('no [Foxy Pirates] Leader is needed: a Shanks Leader still gets the DON!!', () => {
    const g = game(2, 2, LEAD.shanks);
    playChopper(g);
    expect(donOf(g, 'p1').deck).toBe(7);
  });

  it('the added DON!! is rested (active count stays 0 after paying 2)', () => {
    const g = game(2, 2);
    playChopper(g);
    expect(donOf(g, 'p1').active).toBe(0);
  });

  it('DON!! given to my Character counts as on my field: 2 + 1 given vs 2 → nothing', () => {
    const g = game(3, 2, LEAD.shanks, { characters: [{ card: CARD.komei, don: 1 }] });
    // After paying 2: 1 active + 2 rested + 1 given = 4 > 2.
    playChopper(g);
    expect(donOf(g, 'p1').deck).toBe(6);
  });

  it('the opponent’s given DON!! counts for them', () => {
    const g = game(2, 0, LEAD.shanks, {}, { characters: [{ card: VAN.sai, don: 3 }] });
    playChopper(g);
    expect(donOf(g, 'p1')).toMatchObject({ rested: 3, deck: 7 });
  });

  it('with an empty DON!! deck nothing is added', () => {
    const g = game(10, 10, LEAD.shanks, { donDeck: 0 });
    playChopper(g);
    expect(donOf(g, 'p1')).toMatchObject({ active: 8, rested: 2, deck: 0 });
  });

  it('[Blocker]: Chopper can block an attack aimed at my Leader', () => {
    const g = theirTurn(
      side(LEAD.shanks, PURPLE, { characters: [CHOPPER] }),
      side(LEAD.luffy, RED, { characters: [VAN.marco] }),
    );
    attack(g, g.find('p2', 'characters', VAN.marco), g.leader('p1'));
    expect(blockers(g)).toEqual([g.find('p1', 'characters', CHOPPER)]);
  });
});
