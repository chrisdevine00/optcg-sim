/**
 * OP01-031 Kouzuki Oden (Leader, Green, 5000, 5 Life, {Land of Wano}/{Kouzuki Clan}).
 * "[Activate: Main] [Once Per Turn] You can trash 1 "Land of Wano" type card from your hand:
 * Set up to 2 of your DON!! cards as active."
 */
import { describe, expect, it } from 'vitest';
import {
  abilities,
  activate,
  choiceCards,
  choose,
  don,
  hand,
  kind,
  myTurn,
  pickOpt,
  SG,
  side,
  trash,
} from './helpers-op01-ind-g1.ts';

function game(inHand: string[], rested: number, active = 0) {
  return myTurn(
    side('OP01-031', SG.green1, { hand: inHand, costArea: { active, rested } }),
    side(SG.blueLeader, SG.blue1),
  );
}

/** Run the activation: pay with `card`, then take `n` DON!! if the count is asked. */
function run(g: ReturnType<typeof game>, card: string, n = 2): void {
  activate(g, g.leader('p1'));
  if (kind(g) === 'choose') choose(g, [g.find('p1', 'hand', card)]);
  if (kind(g) === 'choose') pickOpt(g, String(n));
}

describe('OP01-031 Oden (Leader): trash a Land of Wano card to set 2 DON!! active', () => {
  it('trashes the Land of Wano card and sets 2 rested DON!! active', () => {
    const g = game([SG.green1], 4);
    run(g, SG.green1);
    expect(trash(g, 'p1')).toEqual([SG.green1]);
    expect(don(g, 'p1').active).toBe(2);
    expect(don(g, 'p1').rested).toBe(2);
  });

  it('only a {Land of Wano} card can be trashed for the cost', () => {
    const g = game([SG.red3, SG.green3], 2);
    activate(g, g.leader('p1'));
    expect(choiceCards(g)).toEqual([SG.green3]);
    choose(g, [g.find('p1', 'hand', SG.green3)]);
    pickOpt(g, '2');
    expect(hand(g, 'p1')).toEqual([SG.red3]);
    expect(trash(g, 'p1')).toEqual([SG.green3]);
  });

  it('with no {Land of Wano} card in hand it cannot be activated', () => {
    const g = game([SG.red3, SG.blue2], 2);
    expect(abilities(g, g.leader('p1'))).toEqual([]);
  });

  it('with an empty hand it cannot be activated', () => {
    const g = game([], 2);
    expect(abilities(g, g.leader('p1'))).toEqual([]);
  });

  it('sets only the DON!! that are rested: with 1 rested DON!!, 1 becomes active', () => {
    const g = game([SG.green1], 1, 3);
    activate(g, g.leader('p1'));
    choose(g, [g.find('p1', 'hand', SG.green1)]);
    if (kind(g) === 'choose') pickOpt(g, '1');
    expect(don(g, 'p1').active).toBe(4);
    expect(don(g, 'p1').rested).toBe(0);
  });

  it('with 5 rested DON!! exactly 2 become active ("up to 2")', () => {
    const g = game([SG.green1], 5);
    run(g, SG.green1);
    expect(don(g, 'p1').active).toBe(2);
    expect(don(g, 'p1').rested).toBe(3);
  });

  it('[Once Per Turn]: a second {Land of Wano} card cannot be used for another activation', () => {
    const g = game([SG.green1, SG.green3], 6);
    run(g, SG.green1);
    expect(kind(g)).toBe('main');
    expect(abilities(g, g.leader('p1'))).toEqual([]);
    expect(hand(g, 'p1')).toHaveLength(1);
  });

  it('only 1 card is trashed per activation', () => {
    const g = game([SG.green1, SG.green3], 2);
    run(g, SG.green3);
    expect(trash(g, 'p1')).toEqual([SG.green3]);
    expect(hand(g, 'p1')).toEqual([SG.green1]);
  });

  it('"up to 2": choosing 0 sets nothing active (the card was still trashed as the cost)', () => {
    const g = game([SG.green1], 3);
    run(g, SG.green1, 0);
    expect(don(g, 'p1').active).toBe(0);
    expect(don(g, 'p1').rested).toBe(3);
    expect(trash(g, 'p1')).toEqual([SG.green1]);
  });
});
