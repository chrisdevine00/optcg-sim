/**
 * OP01-060 Donquixote Doflamingo (Leader, Blue, 5000, 5 Life).
 * "[DON!! x2] [When Attacking] (1): Reveal 1 card from the top of your deck. If that card is a
 * "The Seven Warlords of the Sea" type Character card with a cost of 4 or less, you may play that
 * card rested."
 */
import { describe, expect, it } from 'vitest';
import {
  attack,
  board,
  deckOf,
  don,
  kind,
  myTurn,
  SG,
  settleNo,
  settleYes,
  side,
} from './helpers-op01-ind-g1.ts';

const SW3 = SG.blue3; // ST03-002 Edward Weevil: Blue, cost 3, 5000, {The Seven Warlords of the Sea}
const SW4 = 'OP02-054'; // Blue, cost 4, 6000, {The Seven Warlords of the Sea}/{Thriller Bark Pirates}
const SW6 = SG.blue6; // OP02-055 Blue, cost 6, 8000, {The Seven Warlords of the Sea}

function game(top: string, leaderDon = 2, active = 3) {
  return myTurn(
    side({ card: 'OP01-060', don: leaderDon } as never, SG.blue1, {
      deck: [top, SG.blue1, SG.blue1, SG.blue1, SG.blue1, SG.blue1],
      costArea: { active, rested: 0 },
    }),
    side(SG.redLeader, SG.red1, { life: [SG.red1, SG.red1, SG.red1, SG.red1] }),
  );
}

function swing(g: ReturnType<typeof game>, yes = true) {
  attack(g, g.leader('p1'), g.leader('p2'));
  if (yes) settleYes(g, 'p1');
  else settleNo(g, 'p1');
}

describe('OP01-060 Doflamingo (Leader): [DON!! x2] [When Attacking] (1) reveal, maybe play a Warlord rested', () => {
  it('top card is a cost 3 Warlord Character: it is played rested', () => {
    const g = game(SW3);
    swing(g);
    const c = g.find('p1', 'characters', SW3);
    expect(g.card(c).rested).toBe(true);
    expect(deckOf(g, 'p1')[0]).toBe(SG.blue1);
  });

  it('a cost 4 Warlord is played (boundary)', () => {
    const g = game(SW4);
    swing(g);
    expect(board(g, 'p1')).toEqual([SW4]);
  });

  it('a cost 6 Warlord is not played and stays on top of the deck', () => {
    const g = game(SW6);
    swing(g);
    expect(board(g, 'p1')).toEqual([]);
    expect(deckOf(g, 'p1')[0]).toBe(SW6);
  });

  it('a Character that is not a Warlord (Mohji) is not played', () => {
    const g = game(SG.blue1);
    swing(g);
    expect(board(g, 'p1')).toEqual([]);
    expect(deckOf(g, 'p1')).toHaveLength(6);
  });

  it('"you may": declining leaves the Warlord on top of the deck', () => {
    const g = game(SW3);
    swing(g, false);
    expect(board(g, 'p1')).toEqual([]);
    expect(deckOf(g, 'p1')[0]).toBe(SW3);
  });

  it('the cost of (1) is paid: 1 DON!! is rested', () => {
    const g = game(SW3, 2, 3);
    swing(g);
    expect(don(g, 'p1').active).toBe(2);
    expect(don(g, 'p1').rested).toBe(1);
  });

  it('with only 1 DON!! on the Leader the ability does not trigger', () => {
    const g = game(SW3, 1, 3);
    swing(g);
    expect(board(g, 'p1')).toEqual([]);
    expect(deckOf(g, 'p1')[0]).toBe(SW3);
  });

  it('with no active DON!! to rest for the cost, nothing is revealed or played', () => {
    const g = game(SW3, 2, 0);
    attack(g, g.leader('p1'), g.leader('p2'));
    if (kind(g) !== 'block') settleNo(g, 'p1');
    expect(board(g, 'p1')).toEqual([]);
    expect(deckOf(g, 'p1')[0]).toBe(SW3);
  });

  it('it triggers when attacking only: without an attack nothing is played', () => {
    const g = game(SW3);
    expect(board(g, 'p1')).toEqual([]);
    expect(deckOf(g, 'p1')[0]).toBe(SW3);
  });

  it('the played Warlord enters rested, so it cannot attack this turn (and it is only 1 card)', () => {
    const g = game(SW3);
    swing(g);
    expect(board(g, 'p1')).toHaveLength(1);
    expect(g.card(g.find('p1', 'characters', SW3)).rested).toBe(true);
  });
});
