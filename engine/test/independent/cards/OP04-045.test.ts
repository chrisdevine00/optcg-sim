/**
 * OP04-045 King (Blue Character, cost 7, 8000, Counter +1000, {Animal Kingdom Pirates}).
 * "[On Play] Draw 1 card."
 */
import { describe, expect, it } from 'vitest';
import {
  act,
  charIds,
  deckIds,
  fillN,
  handIds,
  LD,
  mine,
  playCard,
  SC,
  theirs,
  oppAttackLeader,
  decision,
} from './helpers-op04-ind-g3.ts';

const ME = 'OP04-045';
const deck = [SC.c3, SC.c2, ...fillN(SC.g1, 12)];

describe('OP04-045 King', () => {
  it('[On Play] draws the top card of the deck', () => {
    const g = mine({ hand: [ME], deck }, {}, LD.akpBlue);
    playCard(g, ME);
    expect(handIds(g)).toEqual([SC.c3]);
    expect(charIds(g)).toEqual([ME]);
  });

  it('draws exactly 1 card: the deck loses one card and the next card stays', () => {
    const g = mine({ hand: [ME], deck }, {}, LD.akpBlue);
    playCard(g, ME);
    expect(deckIds(g)).toHaveLength(13);
    expect(deckIds(g)[0]).toBe(SC.c2);
  });

  it('the played King is on the field with 8000 power', () => {
    const g = mine({ hand: [ME], deck }, {}, LD.akpBlue);
    playCard(g, ME);
    expect(g.power(g.find('p1', 'characters', ME))).toBe(8000);
  });

  it('the effect is mandatory: no question is asked', () => {
    const g = mine({ hand: [ME], deck }, {}, LD.akpBlue);
    playCard(g, ME);
    expect(decision(g)?.kind).toBe('main');
  });

  it('nothing is drawn when King is simply on the field (no [On Play] without playing)', () => {
    const g = mine({ characters: [ME], deck }, {}, LD.akpBlue);
    expect(handIds(g)).toEqual([]);
  });

  it('costs 7: with 6 active DON!! it cannot be played', () => {
    const g = mine({ hand: [ME], deck, costArea: { active: 6, rested: 0 } }, {}, LD.akpBlue);
    expect(g.legal().some((a) => a.type === 'playCard')).toBe(false);
  });

  it('it can be played with exactly 7 DON!! and uses them up', () => {
    const g = mine({ hand: [ME], deck, costArea: { active: 7, rested: 0 } }, {}, LD.akpBlue);
    playCard(g, ME);
    expect(g.legal().some((a) => a.type === 'playCard')).toBe(false);
    expect(handIds(g)).toEqual([SC.c3]);
  });

  it('[On Play] does not fire when King is used as a Counter from hand (+1000 power)', () => {
    const g = theirs({ hand: [ME], deck, costArea: { active: 0, rested: 0 } }, {}, LD.akpBlue);
    oppAttackLeader(g);
    act(g, { type: 'block', blocker: null });
    const counter = g.legal().find((a) => a.type === 'counter');
    expect(counter).toBeDefined();
    g.act(counter!);
    expect(handIds(g)).toEqual([]);
    expect(deckIds(g)).toHaveLength(14);
  });
});
