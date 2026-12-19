/**
 * OP07-060 Itomimizu (Character, Purple, cost 3, 0 power, Foxy Pirates).
 *
 * Card text (cards/data):
 *   "[Activate: Main] [Once Per Turn] If your Leader has the [Foxy Pirates] type and you have no
 *    other [Itomimizu], add up to 1 DON!! card from your DON!! deck and rest it."
 */
import { describe, expect, it } from 'vitest';
import {
  abilities,
  activate,
  canActivate,
  donOf,
  myTurn,
  RED,
  settleYes,
  theirTurn,
} from './kit.ts';
import { CARD, LEAD, PURPLE, side } from './helpers-op07-ind-g1.ts';

const ITO = 'OP07-060';
const FOXY_LEADER = 'OP07-059';

function game(
  leader: string,
  chars: (string | { card: string; rested?: boolean })[],
  mine: Parameters<typeof side>[2] = {},
) {
  return myTurn(
    side(leader, PURPLE, { characters: chars, costArea: { active: 2, rested: 0 }, ...mine }),
    side(LEAD.luffy, RED),
  );
}

describe('OP07-060 Itomimizu: [Activate: Main] [Once Per Turn] Foxy Pirates Leader, no other [Itomimizu]: add 1 DON!! rested', () => {
  it('happy path: 1 DON!! is added from the DON!! deck and arrives rested', () => {
    const g = game(FOXY_LEADER, [ITO]);
    expect(donOf(g, 'p1')).toMatchObject({ active: 2, rested: 0, deck: 8 });
    activate(g, g.find('p1', 'characters', ITO));
    settleYes(g, 'p1');
    expect(donOf(g, 'p1')).toMatchObject({ active: 2, rested: 1, deck: 7 });
  });

  it('a Leader without the [Foxy Pirates] type: the effect adds nothing', () => {
    const g = game(LEAD.shanks, [ITO]);
    if (canActivate(g, g.find('p1', 'characters', ITO))) {
      activate(g, g.find('p1', 'characters', ITO));
      settleYes(g, 'p1');
    }
    expect(donOf(g, 'p1')).toMatchObject({ active: 2, rested: 0, deck: 8 });
  });

  it('"no other [Itomimizu]": with a second Itomimizu on the field nothing is added', () => {
    const g = game(FOXY_LEADER, [ITO, ITO]);
    const a = g.find('p1', 'characters', ITO, 0);
    if (canActivate(g, a)) {
      activate(g, a);
      settleYes(g, 'p1');
    }
    expect(donOf(g, 'p1')).toMatchObject({ rested: 0, deck: 8 });
  });

  it('a Foxy Pirates Character that is not Itomimizu does not block the effect', () => {
    const g = game(FOXY_LEADER, [ITO, CARD.komei]);
    activate(g, g.find('p1', 'characters', ITO));
    settleYes(g, 'p1');
    expect(donOf(g, 'p1')).toMatchObject({ rested: 1, deck: 7 });
  });

  it('[Once Per Turn]: after one use it cannot be activated again', () => {
    const g = game(FOXY_LEADER, [ITO]);
    const ito = g.find('p1', 'characters', ITO);
    activate(g, ito);
    settleYes(g, 'p1');
    expect(abilities(g, ito)).toEqual([]);
    expect(donOf(g, 'p1').rested).toBe(1);
  });

  it('the added DON!! is rested, not active (active count unchanged)', () => {
    const g = game(FOXY_LEADER, [ITO]);
    activate(g, g.find('p1', 'characters', ITO));
    settleYes(g, 'p1');
    expect(donOf(g, 'p1').active).toBe(2);
  });

  it('with an empty DON!! deck nothing is added and nothing breaks', () => {
    const g = game(FOXY_LEADER, [ITO], { donDeck: 0, costArea: { active: 10, rested: 0 } });
    const ito = g.find('p1', 'characters', ITO);
    if (canActivate(g, ito)) {
      activate(g, ito);
      settleYes(g, 'p1');
    }
    expect(donOf(g, 'p1')).toMatchObject({ active: 10, rested: 0, deck: 0 });
  });

  it('there is no DON!! cost: it works with 0 DON!! on the field', () => {
    const g = game(FOXY_LEADER, [ITO], { costArea: { active: 0, rested: 0 } });
    activate(g, g.find('p1', 'characters', ITO));
    settleYes(g, 'p1');
    expect(donOf(g, 'p1')).toMatchObject({ active: 0, rested: 1 });
  });

  it('[Activate: Main] cannot be used on the opponent’s turn', () => {
    const g = theirTurn(
      side(FOXY_LEADER, PURPLE, { characters: [ITO], costArea: { active: 2, rested: 0 } }),
      side(LEAD.luffy, RED),
    );
    expect(abilities(g, g.find('p1', 'characters', ITO))).toEqual([]);
  });
});
