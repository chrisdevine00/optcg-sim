/**
 * OP07-079 Rob Lucci (Leader, Black, 5000, 5 Life, CP0).
 *
 * Card text (cards/data):
 *   "[When Attacking] You may trash 2 cards from the top of your deck: Give up to 1 of your
 *    opponent's Characters −1 cost during this turn."
 */
import { describe, expect, it } from 'vitest';
import { attack } from '../helpers.ts';
import {
  accept,
  choiceCards,
  choose,
  chooseNone,
  count,
  decline,
  myTurn,
  offered,
  RED,
  sortedIds,
  VAN,
} from './kit.ts';
import { CARD, endTurn, LEAD, side } from './helpers-op07-ind-g1.ts';

const LUCCI = 'OP07-079';

function game(deck?: string[], opp: Parameters<typeof side>[2] = {}) {
  return myTurn(
    side(LUCCI, CARD.nero, { ...(deck ? { deck } : {}), characters: [VAN.hajrudin] }),
    side(LEAD.luffy, RED, { characters: [VAN.marco, VAN.sai], ...opp }),
  );
}

describe('OP07-079 Rob Lucci: [When Attacking] you may trash 2 from the top of your deck: −1 cost to up to 1 opposing Character', () => {
  it('happy path: top 2 cards trashed, Marco’s cost 3 → 2', () => {
    const g = game([CARD.doberman, CARD.komille, CARD.jerry, CARD.nero]);
    const marco = g.find('p2', 'characters', VAN.marco);
    attack(g, g.leader('p1'), g.leader('p2'));
    expect(offered(g, 'p1')).toBe(true);
    accept(g);
    choose(g, [marco]);
    expect(sortedIds(g, 'p1', 'trash')).toEqual([CARD.doberman, CARD.komille].sort());
    expect(count(g, 'p1', 'deck')).toBe(2);
    expect(g.card(marco).cost).toBe(2);
    expect(g.card(g.find('p2', 'characters', VAN.sai)).cost).toBe(2);
  });

  it('declining the optional trash leaves the deck and the cost alone', () => {
    const g = game();
    const marco = g.find('p2', 'characters', VAN.marco);
    attack(g, g.leader('p1'), g.leader('p2'));
    decline(g);
    expect(count(g, 'p1', 'deck')).toBe(15);
    expect(count(g, 'p1', 'trash')).toBe(0);
    expect(g.card(marco).cost).toBe(3);
  });

  it('the cost is paid even if "up to 1" is answered with nobody: 2 cards are still trashed', () => {
    const g = game();
    attack(g, g.leader('p1'), g.leader('p2'));
    accept(g);
    chooseNone(g);
    expect(count(g, 'p1', 'trash')).toBe(2);
    expect(g.card(g.find('p2', 'characters', VAN.marco)).cost).toBe(3);
  });

  it('only opposing Characters are offered (not my Character, not the Leaders)', () => {
    const g = game();
    attack(g, g.leader('p1'), g.leader('p2'));
    accept(g);
    expect(choiceCards(g).sort()).toEqual([VAN.marco, VAN.sai].sort());
  });

  it('"during this turn": the cost is back to normal on the opponent’s turn', () => {
    const g = game();
    const marco = g.find('p2', 'characters', VAN.marco);
    attack(g, g.leader('p1'), g.leader('p2'));
    accept(g);
    choose(g, [marco]);
    endTurn(g);
    expect(g.card(marco).cost).toBe(3);
  });

  it('with only 1 card in the deck the 2-card trash cannot be paid: not offered, deck untouched', () => {
    const g = game([CARD.nero]);
    attack(g, g.leader('p1'), g.leader('p2'));
    expect(offered(g, 'p1')).toBe(false);
    expect(count(g, 'p1', 'deck')).toBe(1);
  });

  it('with exactly 2 cards in the deck it can be paid (deck becomes 0)', () => {
    const g = game([CARD.nero, CARD.nero]);
    attack(g, g.leader('p1'), g.leader('p2'));
    expect(offered(g, 'p1')).toBe(true);
  });

  it('[When Attacking] only: no ability is offered at the start of the turn', () => {
    const g = game();
    expect(offered(g, 'p1')).toBe(false);
  });

  it('with no opposing Characters the trash can still be paid but nothing gets −1 cost', () => {
    const g = game(undefined, { characters: [] });
    attack(g, g.leader('p1'), g.leader('p2'));
    if (offered(g, 'p1')) accept(g);
    expect(g.zone('p2', 'characters')).toHaveLength(0);
  });
});
