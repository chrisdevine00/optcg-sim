/**
 * OP07-071 Foxy (Character, Purple, cost 7, 7000, Foxy Pirates).
 *
 * Card text (cards/data):
 *   "[Opponent's Turn] If your Leader has the [Foxy Pirates] type, give all of your opponent's
 *    Characters −1000 power. [Activate: Main] [Once Per Turn] Add up to 1 DON!! card from your DON!!
 *    deck and rest it."
 */
import { describe, expect, it } from 'vitest';
import { attack, passBlock, passCounter } from '../helpers.ts';
import { abilities, activate, donOf, myTurn, RED, settleYes, theirTurn, VAN } from './kit.ts';
import { LEAD, PURPLE, side } from './helpers-op07-ind-g1.ts';

const FOXY = 'OP07-071';
const FOXY_LEADER = 'OP07-059';

function theirs(leader: string, oppChars: string[] = [VAN.marco, VAN.sai]) {
  return theirTurn(
    side(leader, PURPLE, { characters: [FOXY] }),
    side(LEAD.luffy, RED, { characters: oppChars }),
  );
}

describe('OP07-071 Foxy: [Opponent’s Turn] Foxy Pirates Leader: opposing Characters −1000; [Activate: Main] add 1 DON!! rested', () => {
  it('happy path: on the opponent’s turn all their Characters get −1000 (5000 → 4000, 4000 → 3000)', () => {
    const g = theirs(FOXY_LEADER);
    expect(g.power(g.find('p2', 'characters', VAN.marco))).toBe(4000);
    expect(g.power(g.find('p2', 'characters', VAN.sai))).toBe(3000);
  });

  it('only Characters are affected: the opposing Leader and my own Characters are not', () => {
    const g = theirs(FOXY_LEADER);
    expect(g.power(g.leader('p2'))).toBe(5000);
    expect(g.power(g.find('p1', 'characters', FOXY))).toBe(7000);
  });

  it('a Leader without [Foxy Pirates]: no −1000', () => {
    const g = theirs(LEAD.shanks);
    expect(g.power(g.find('p2', 'characters', VAN.marco))).toBe(5000);
  });

  it('on my own turn the −1000 does not apply', () => {
    const g = myTurn(
      side(FOXY_LEADER, PURPLE, { characters: [FOXY] }),
      side(LEAD.luffy, RED, { characters: [VAN.marco] }),
    );
    expect(g.power(g.find('p2', 'characters', VAN.marco))).toBe(5000);
  });

  it('in battle: Marco (5000 −1000 = 4000) attacking my 5000 Leader deals no damage', () => {
    const g = theirs(FOXY_LEADER);
    attack(g, g.find('p2', 'characters', VAN.marco), g.leader('p1'));
    passBlock(g);
    passCounter(g);
    expect(g.life('p1')).toBe(4);
  });

  it('without the effect (non-Foxy Leader) the same attack hits: 5000 vs 5000', () => {
    const g = theirs(LEAD.shanks);
    attack(g, g.find('p2', 'characters', VAN.marco), g.leader('p1'));
    passBlock(g);
    passCounter(g);
    expect(g.life('p1')).toBe(3);
  });

  it('[Activate: Main]: adds 1 DON!! from the DON!! deck, rested', () => {
    const g = myTurn(
      side(FOXY_LEADER, PURPLE, { characters: [FOXY], costArea: { active: 1, rested: 0 } }),
      side(LEAD.luffy, RED),
    );
    activate(g, g.find('p1', 'characters', FOXY));
    settleYes(g, 'p1');
    expect(donOf(g, 'p1')).toMatchObject({ active: 1, rested: 1, deck: 8 });
  });

  it('[Activate: Main] needs no [Foxy Pirates] Leader: a Shanks Leader may use it', () => {
    const g = myTurn(
      side(LEAD.shanks, PURPLE, { characters: [FOXY], costArea: { active: 1, rested: 0 } }),
      side(LEAD.luffy, RED),
    );
    activate(g, g.find('p1', 'characters', FOXY));
    settleYes(g, 'p1');
    expect(donOf(g, 'p1').rested).toBe(1);
  });

  it('[Once Per Turn]: after one use it is not offered again', () => {
    const g = myTurn(
      side(FOXY_LEADER, PURPLE, { characters: [FOXY], costArea: { active: 1, rested: 0 } }),
      side(LEAD.luffy, RED),
    );
    const foxy = g.find('p1', 'characters', FOXY);
    activate(g, foxy);
    settleYes(g, 'p1');
    expect(abilities(g, foxy)).toEqual([]);
    expect(donOf(g, 'p1').rested).toBe(1);
  });
});
