/**
 * OP08-062 Charlotte Katakuri (Character, Purple, cost 2, 3000, Counter +1000, type Big Mom Pirates).
 *
 * Card text (cards/data):
 *   "[Activate:Main] You may trash this Character: If your Leader has the {Big Mom Pirates} type,
 *    play up to 1 [Charlotte Katakuri] from your hand with a cost of 3 or more that is equal to or
 *    less than the number of DON!! cards on your opponent's field."
 *
 * Rules: the trash is a cost paid first (CR 8-1-3); DON!! "on the field" includes the cost area and
 * DON!! given to Leader/Characters (CR 6-5); [Charlotte Katakuri] is an exact name (CR 2-1-2);
 * "up to 1" (CR 8-4-4-1). Scenery in hand: ST20-001 Charlotte Katakuri (Yellow, cost 5, 6000,
 * [Blocker]); OP11-067 Charlotte Katakuri (Purple, cost 8, 8000, [Blocker]).
 */
import { describe, expect, it } from 'vitest';
import { activate, canActivate, choiceCards, choose, chooseNone, kind } from './kit.ts';
import { board, hand, myTurn, RED, SC, side, sideP, trash } from './helpers-op08-ind-g1.ts';
import type { PlayerSpec } from '@optcg/engine';
import type { TestGame } from '../../fixtures/index.ts';

const KATA2 = 'OP08-062';
const KATA5 = 'ST20-001';
const KATA8 = 'OP11-067';
const PURPLE = 'ST05-007';

function game(
  p1: Partial<PlayerSpec> = {},
  p2: Partial<PlayerSpec> = {},
  leader: string = SC.katakuriLeader,
) {
  return myTurn(
    side(leader, PURPLE, { characters: [KATA2], hand: [KATA5, KATA8, SC.smoothie], ...p1 }),
    side(SC.luffy, RED, { costArea: { active: 5, rested: 0 }, ...p2 }),
  );
}

const me = (g: TestGame) => g.find('p1', 'characters', KATA2);

describe('OP08-062 Charlotte Katakuri: [Activate: Main] trash this: play a Katakuri (cost 3+, <= opp DON!!) from hand', () => {
  it('happy path: pays the trash, plays a cost 5 Katakuri when the opponent has 5 DON!!', () => {
    const g = game();
    activate(g, me(g));
    choose(g, [g.find('p1', 'hand', KATA5)]);
    expect(board(g, 'p1')).toEqual([KATA5]);
    expect(trash(g, 'p1')).toEqual([KATA2]);
    expect(hand(g, 'p1')).toEqual([KATA8, SC.smoothie].sort());
  });

  it('the limit is "equal to or less than" the opponent’s DON!!: cost 5 is offered at exactly 5, cost 8 is not', () => {
    const g = game();
    activate(g, me(g));
    expect(choiceCards(g)).toEqual([KATA5]);
    chooseNone(g);
  });

  it('with 4 DON!! on the opponent’s field the cost 5 Katakuri is not playable', () => {
    const g = game({}, { costArea: { active: 4, rested: 0 } });
    activate(g, me(g));
    expect(choiceCards(g)).toEqual([]);
    if (kind(g) === 'choose') chooseNone(g);
    expect(board(g, 'p1')).toEqual([]);
  });

  it('with 8 DON!! on the opponent’s field the cost 8 Katakuri becomes playable too', () => {
    const g = game({}, { costArea: { active: 8, rested: 0 } });
    activate(g, me(g));
    expect(choiceCards(g)).toEqual([KATA5, KATA8].sort());
    choose(g, [g.find('p1', 'hand', KATA8)]);
    expect(board(g, 'p1')).toEqual([KATA8]);
  });

  it('DON!! given to the opponent’s Leader and Characters count as DON!! on their field', () => {
    const g = game(
      {},
      { costArea: { active: 2, rested: 0 }, characters: [{ card: SC.komachiyo, don: 1 }] },
      SC.katakuriLeader,
    );
    // 2 in the cost area + 1 given = 3 on the field: cost 5 is still too much
    activate(g, me(g));
    expect(choiceCards(g)).toEqual([]);
    if (kind(g) === 'choose') chooseNone(g);
    const h = myTurn(
      side(SC.katakuriLeader, PURPLE, { characters: [KATA2], hand: [KATA5] }),
      sideP({ card: SC.luffy, don: 2 }, RED, {
        costArea: { active: 1, rested: 0 },
        characters: [{ card: SC.komachiyo, don: 2 }],
      }),
    );
    // 1 + 2 + 2 = 5 on the field
    activate(h, h.find('p1', 'characters', KATA2));
    expect(choiceCards(h)).toEqual([KATA5]);
  });

  it('cost "3 or more": a cost 2 [Charlotte Katakuri] in hand is never offered', () => {
    const g = game({ hand: [KATA2, KATA5] }, { costArea: { active: 10, rested: 0 } });
    activate(g, g.find('p1', 'characters', KATA2));
    expect(choiceCards(g)).toEqual([KATA5]);
    chooseNone(g);
  });

  it('the name is exact: another Big Mom Pirates Character in hand (Smoothie, cost 7) is never offered', () => {
    const g = game({}, { costArea: { active: 10, rested: 0 } });
    activate(g, me(g));
    expect(choiceCards(g)).not.toContain(SC.smoothie);
    chooseNone(g);
  });

  it('"up to 1": choosing none plays nothing, but the trash was paid', () => {
    const g = game();
    activate(g, me(g));
    chooseNone(g);
    expect(board(g, 'p1')).toEqual([]);
    expect(trash(g, 'p1')).toEqual([KATA2]);
  });

  it('the Katakuri is played active (not rested) and the trashed one is in the trash, not on the field', () => {
    const g = game();
    activate(g, me(g));
    choose(g, [g.find('p1', 'hand', KATA5)]);
    expect(g.card(g.find('p1', 'characters', KATA5)).rested).toBe(false);
    expect(g.zone('p1', 'characters')).toHaveLength(1);
  });

  it('the Leader must have the Big Mom Pirates type: with another Leader nothing is played', () => {
    const g = game({}, {}, SC.kaidoLeader);
    if (canActivate(g, me(g))) {
      activate(g, me(g));
      if (kind(g) === 'choose' && choiceCards(g).length) choose(g, [g.find('p1', 'hand', KATA5)]);
    }
    expect(board(g, 'p1')).not.toContain(KATA5);
  });
});
