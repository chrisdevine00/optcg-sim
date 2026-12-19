/**
 * OP07-045 Jinbe (Character, Blue, cost 4, 5000, Fish-Man / Seven Warlords / Sun Pirates).
 *
 * Card text (cards/data):
 *   "[On Play] Play up to 1 [The Seven Warlords of the Sea] type Character card with a cost of 4 or
 *    less other than [Jinbe] from your hand."
 */
import { describe, expect, it } from 'vitest';
import { play } from '../helpers.ts';
import {
  BLUE,
  choiceCards,
  choose,
  chooseNone,
  donOf,
  myTurn,
  RED,
  settleYes,
  sortedIds,
} from './kit.ts';
import { CARD, LEAD, side } from './helpers-op07-ind-g1.ts';

const JINBE = 'OP07-045';
const MORIA4 = 'OP02-054'; // Gecko Moria: Blue, cost 4, 6000, Seven Warlords, no text

function game(hand: string[], active = 4) {
  return myTurn(
    side(LEAD.crocodile, BLUE, { hand: [JINBE, ...hand], costArea: { active, rested: 0 } }),
    side(LEAD.luffy, RED),
  );
}

describe('OP07-045 Jinbe: [On Play] play up to 1 Seven Warlords Character (cost ≤ 4, not Jinbe) from hand', () => {
  it('happy path: Edward Weevil (cost 3) is played from hand for free', () => {
    const g = game([CARD.weevil]);
    play(g, g.find('p1', 'hand', JINBE));
    choose(g, [g.find('p1', 'hand', CARD.weevil)]);
    expect(sortedIds(g, 'p1', 'characters')).toEqual([JINBE, CARD.weevil].sort());
    expect(sortedIds(g, 'p1', 'hand')).toEqual([]);
    // Jinbe cost 4 was paid; Weevil's cost was not.
    expect(donOf(g, 'p1')).toMatchObject({ active: 0, rested: 4 });
  });

  it('cost boundary: a cost 4 Warlord (Moria) is offered, a cost 6 Warlord (Mihawk) is not', () => {
    const g = game([MORIA4, CARD.mihawk6]);
    play(g, g.find('p1', 'hand', JINBE));
    expect(choiceCards(g)).toEqual([MORIA4]);
  });

  it('"other than [Jinbe]": another card named Jinbe (ST03-006, a Warlord) is not offered', () => {
    const g = game([CARD.jinbe2, CARD.weevil]);
    play(g, g.find('p1', 'hand', JINBE));
    expect(choiceCards(g)).toEqual([CARD.weevil]);
  });

  it('only Seven Warlords: a non-Warlord Blue Character in hand is not offered', () => {
    const g = game([BLUE, CARD.genzo2, CARD.weevil]);
    play(g, g.find('p1', 'hand', JINBE));
    expect(choiceCards(g)).toEqual([CARD.weevil]);
  });

  it('"up to 1": choosing nothing plays nothing', () => {
    const g = game([CARD.weevil]);
    play(g, g.find('p1', 'hand', JINBE));
    chooseNone(g);
    expect(sortedIds(g, 'p1', 'characters')).toEqual([JINBE]);
    expect(sortedIds(g, 'p1', 'hand')).toEqual([CARD.weevil]);
  });

  it('only 1 card is played when several qualify', () => {
    const g = game([CARD.weevil, CARD.buggy1]);
    play(g, g.find('p1', 'hand', JINBE));
    choose(g, [g.find('p1', 'hand', CARD.buggy1)]);
    expect(sortedIds(g, 'p1', 'characters')).toEqual([JINBE, CARD.buggy1].sort());
    expect(sortedIds(g, 'p1', 'hand')).toEqual([CARD.weevil]);
  });

  it('only from hand: a Warlord in the deck is not an option (empty hand → nothing to choose)', () => {
    const g = game([]);
    play(g, g.find('p1', 'hand', JINBE));
    settleYes(g, 'p1');
    expect(sortedIds(g, 'p1', 'characters')).toEqual([JINBE]);
  });

  it('the played Character enters active and with its printed power', () => {
    const g = game([CARD.weevil]);
    play(g, g.find('p1', 'hand', JINBE));
    choose(g, [g.find('p1', 'hand', CARD.weevil)]);
    const w = g.find('p1', 'characters', CARD.weevil);
    expect(g.card(w).rested).toBe(false);
    expect(g.power(w)).toBe(5000);
  });

  it('Jinbe himself enters play with 5000 power', () => {
    const g = game([]);
    play(g, g.find('p1', 'hand', JINBE));
    settleYes(g, 'p1');
    expect(g.power(g.find('p1', 'characters', JINBE))).toBe(5000);
  });
});
