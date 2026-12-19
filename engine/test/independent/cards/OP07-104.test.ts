/**
 * OP07-104 Nico Robin (Character, Yellow, cost 3, 4000, Straw Hat Crew / Egghead).
 *
 * Card text (cards/data):
 *   effectText: (none)
 *   triggerText: "If your Leader has the {Egghead} type, draw 2 cards."
 */
import { describe, expect, it } from 'vitest';
import { act, attack, decision, fill, passBlock, play } from '../helpers.ts';
import { abilities, count, myTurn, RED, settleYes, sortedIds, theirTurn, VAN } from './kit.ts';
import { LEAD, side } from './helpers-op07-ind-g1.ts';

const ROBIN = 'OP07-104';
const YELLOW = VAN.ultiAkp;
const EGG_LEADER = 'OP07-097';

function trig(leader: string, deck?: string[]) {
  const g = theirTurn(
    side(leader, YELLOW, { life: [ROBIN, ...fill(YELLOW, 3)], ...(deck ? { deck } : {}) }),
    side(LEAD.luffy, RED, { characters: [VAN.marco] }),
  );
  attack(g, g.find('p2', 'characters', VAN.marco), g.leader('p1'));
  passBlock(g);
  act(g, { type: 'endCounter' });
  return g;
}

describe('OP07-104 Nico Robin: [Trigger] if my Leader has the {Egghead} type, draw 2', () => {
  it('happy path: Egghead Leader → trigger draws 2 cards and the card is trashed', () => {
    const g = trig(EGG_LEADER);
    expect(decision(g)).toMatchObject({ kind: 'trigger', player: 'p1' });
    act(g, { type: 'trigger', activate: true });
    settleYes(g, 'p1');
    expect(count(g, 'p1', 'hand')).toBe(2);
    expect(count(g, 'p1', 'deck')).toBe(13);
    expect(sortedIds(g, 'p1', 'trash')).toEqual([ROBIN]);
    expect(g.life('p1')).toBe(3);
  });

  it('a Leader without the {Egghead} type: activating the trigger draws nothing', () => {
    const g = trig(LEAD.shanks);
    act(g, { type: 'trigger', activate: true });
    settleYes(g, 'p1');
    expect(count(g, 'p1', 'hand')).toBe(0);
    expect(count(g, 'p1', 'deck')).toBe(15);
  });

  it('the trigger is optional: declining adds Robin to my hand and draws nothing', () => {
    const g = trig(EGG_LEADER);
    act(g, { type: 'trigger', activate: false });
    expect(sortedIds(g, 'p1', 'hand')).toEqual([ROBIN]);
    expect(count(g, 'p1', 'deck')).toBe(15);
  });

  it('exactly 2 cards are drawn, not 1 or 3', () => {
    const g = trig(EGG_LEADER);
    act(g, { type: 'trigger', activate: true });
    settleYes(g, 'p1');
    expect(count(g, 'p1', 'hand')).toBe(2);
  });

  it('the trigger offers an activation (the damage decision is a trigger for p1)', () => {
    const g = trig(EGG_LEADER);
    expect(g.legal().some((a) => a.type === 'trigger' && a.activate)).toBe(true);
  });

  it('with 1 card in the deck, drawing 2 empties the deck and loses the game', () => {
    const g = trig(EGG_LEADER, [VAN.mohji]);
    act(g, { type: 'trigger', activate: true });
    settleYes(g, 'p1');
    expect(decision(g)).toBeNull();
  });

  it('on the field Robin has no effect: no ability offered', () => {
    const g = myTurn(side(EGG_LEADER, YELLOW, { characters: [ROBIN] }), side(LEAD.luffy, RED));
    expect(abilities(g, g.find('p1', 'characters', ROBIN))).toEqual([]);
  });

  it('playing Robin from hand draws nothing (no [On Play])', () => {
    const g = myTurn(
      side(EGG_LEADER, YELLOW, { hand: [ROBIN], costArea: { active: 3, rested: 0 } }),
      side(LEAD.luffy, RED),
    );
    play(g, g.find('p1', 'hand', ROBIN));
    expect(count(g, 'p1', 'hand')).toBe(0);
    expect(count(g, 'p1', 'deck')).toBe(15);
  });

  it('Robin has 4000 power and cost 3', () => {
    const g = myTurn(side(EGG_LEADER, YELLOW, { characters: [ROBIN] }), side(LEAD.luffy, RED));
    const r = g.find('p1', 'characters', ROBIN);
    expect(g.power(r)).toBe(4000);
    expect(g.card(r).cost).toBe(3);
  });
});
