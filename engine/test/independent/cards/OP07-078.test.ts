/**
 * OP07-078 Megaton Nine-Tails Rush (Event, Purple, cost 3, Foxy Pirates).
 *
 * Card text (cards/data):
 *   effectText: "[Main] If the number of DON!! cards on your field is equal to or less than the
 *     number on your opponent's field, set up to 1 of your [Foxy] cards as active."
 *   triggerText: "Add up to 1 DON!! card from your DON!! deck and set it as active."
 */
import { describe, expect, it } from 'vitest';
import { act, attack, decision, fill, passBlock, play } from '../helpers.ts';
import {
  choiceCards,
  choose,
  chooseNone,
  donOf,
  myTurn,
  RED,
  settleYes,
  sortedIds,
  theirTurn,
} from './kit.ts';
import { CARD, LEAD, PURPLE, side } from './helpers-op07-ind-g1.ts';

const RUSH = 'OP07-078';
const FOXY_C = 'OP07-071';
const FOXY_L = 'OP07-059';

function game(
  mineActive: number,
  oppActive: number,
  mine: Parameters<typeof side>[2] = {},
  leaderRested = false,
) {
  const base = side(FOXY_L, PURPLE, {
    hand: [RUSH],
    costArea: { active: mineActive, rested: 0 },
    characters: [
      { card: FOXY_C, rested: true },
      { card: CARD.komei, rested: true },
    ],
    ...mine,
  });
  return myTurn(
    { ...base, leader: { card: FOXY_L, rested: leaderRested } },
    side(LEAD.luffy, RED, { costArea: { active: oppActive, rested: 0 } }),
  );
}

describe('OP07-078 Megaton Nine-Tails Rush: [Main] my DON!! ≤ opponent’s: set up to 1 [Foxy] as active; [Trigger] add 1 active DON!!', () => {
  it('happy path: equal DON!! (3 vs 3) → the rested Foxy Character is set active', () => {
    const g = game(3, 3);
    const foxy = g.find('p1', 'characters', FOXY_C);
    play(g, g.find('p1', 'hand', RUSH));
    choose(g, [foxy]);
    expect(g.card(foxy).rested).toBe(false);
  });

  it('my rested Foxy Leader can be the one set active', () => {
    const g = game(3, 3, {}, true);
    play(g, g.find('p1', 'hand', RUSH));
    choose(g, [g.leader('p1')]);
    expect(g.card(g.leader('p1')).rested).toBe(false);
  });

  it('only cards NAMED [Foxy] are offered: a Foxy Pirates Character with another name is not', () => {
    const g = game(3, 3, {}, true);
    play(g, g.find('p1', 'hand', RUSH));
    expect(choiceCards(g).sort()).toEqual([FOXY_C, FOXY_L].sort());
  });

  it('more DON!! than the opponent (3 vs 1 after paying): nothing is set active', () => {
    const g = game(3, 1);
    const foxy = g.find('p1', 'characters', FOXY_C);
    play(g, g.find('p1', 'hand', RUSH));
    settleYes(g, 'p1');
    expect(g.card(foxy).rested).toBe(true);
  });

  it('fewer DON!! than the opponent → it works', () => {
    const g = game(3, 8);
    const foxy = g.find('p1', 'characters', FOXY_C);
    play(g, g.find('p1', 'hand', RUSH));
    choose(g, [foxy]);
    expect(g.card(foxy).rested).toBe(false);
  });

  it('"up to 1": only one of two rested Foxy cards is set active', () => {
    const g = game(3, 3, {}, true);
    const foxy = g.find('p1', 'characters', FOXY_C);
    play(g, g.find('p1', 'hand', RUSH));
    choose(g, [foxy]);
    expect(g.card(g.leader('p1')).rested).toBe(true);
    expect(g.card(foxy).rested).toBe(false);
  });

  it('choosing nobody sets nothing active', () => {
    const g = game(3, 3);
    play(g, g.find('p1', 'hand', RUSH));
    chooseNone(g);
    expect(g.card(g.find('p1', 'characters', FOXY_C)).rested).toBe(true);
  });

  it('DON!! given to my cards counts on my field: 3 + 1 given vs 3 → nothing', () => {
    const g = game(4, 3, { characters: [{ card: FOXY_C, rested: true, don: 1 }] });
    // After paying 3: 1 active + 3 rested + 1 given = 5 > 3.
    const foxy = g.find('p1', 'characters', FOXY_C);
    play(g, g.find('p1', 'hand', RUSH));
    settleYes(g, 'p1');
    expect(g.card(foxy).rested).toBe(true);
  });

  it('[Trigger]: adds 1 DON!! from the deck, set active, and the Event is trashed', () => {
    const g = theirTurn(
      side(FOXY_L, PURPLE, {
        life: [RUSH, ...fill(PURPLE, 3)],
        costArea: { active: 0, rested: 2 },
      }),
      side(LEAD.luffy, RED, { characters: ['OP01-023'] }),
    );
    attack(g, g.find('p2', 'characters', 'OP01-023'), g.leader('p1'));
    passBlock(g);
    act(g, { type: 'endCounter' });
    expect(decision(g)).toMatchObject({ kind: 'trigger', player: 'p1' });
    act(g, { type: 'trigger', activate: true });
    settleYes(g, 'p1');
    expect(donOf(g, 'p1')).toMatchObject({ active: 1, rested: 2, deck: 7 });
    expect(sortedIds(g, 'p1', 'trash')).toEqual([RUSH]);
  });
});
