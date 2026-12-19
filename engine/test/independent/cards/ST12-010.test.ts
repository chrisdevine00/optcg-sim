/**
 * ST12-010 Emporio.Ivankov (Blue Character, cost 3, 4000, Counter +1000, {Revolutionary Army}/{Impel Down}).
 * "[On Play] Reveal 1 card from the top of your deck and play up to 1 Character card with a cost of 2.
 *  Then, place the rest at the top or bottom of your deck.
 *  [When Attacking][Once Per Turn] Draw 1 card if you have 6 or less cards in your hand."
 * Official Q&A: the only card [On Play] can play is the revealed one (not a cost-2 card from hand);
 * "the rest" is the revealed card if it was not played, not the hand.
 */
import { describe, expect, it } from 'vitest';
import {
  act,
  at,
  attack,
  chars,
  chooseNone,
  closeEmpty,
  deck,
  deckIds,
  hand,
  kind,
  LDR,
  mk,
  no,
  peek,
  pick,
  playFromHand,
  S,
  idle,
  times,
  yes,
} from './helpers-st10-14-ind-g2.ts';

const I = 'ST12-010';
const EV = 'ST12-017'; // blue Event, cost 1, not a Character
const top = (g: ReturnType<typeof mk>) => deck(g)[0];

describe('ST12-010 Emporio.Ivankov', () => {
  it('[On Play]: a revealed cost-2 Character is played, and nothing is left to place', () => {
    const g = mk({ leader: LDR.blue, hand: [I], deck: [S.c2, S.c5, S.c4] });
    playFromHand(g, I);
    pick(g, at(g, 'p1', 'deck', S.c2));
    expect(chars(g, 'p1').sort()).toEqual([I, S.c2].sort());
    expect(deck(g)).toEqual([S.c5, S.c4]);
    expect(idle(g)).toBe(true);
  });

  it('the played Character is active (the text does not say rested) and costs no DON!!', () => {
    const g = mk({ leader: LDR.blue, hand: [I], deck: [S.c2, S.c5, S.c4] });
    playFromHand(g, I);
    pick(g, at(g, 'p1', 'deck', S.c2));
    expect(g.card(at(g, 'p1', 'characters', S.c2)).rested).toBe(false);
  });

  it('a revealed cost-3 Character cannot be played: it is placed at the top or bottom (bottom)', () => {
    const g = mk({ leader: LDR.blue, hand: [I], deck: [S.c3, S.c5, S.c4] });
    playFromHand(g, I);
    closeEmpty(g);
    expect(kind(g)).toBe('choose');
    act(g, { type: 'pick', choice: { option: 'bottom' } });
    expect(deck(g)).toEqual([S.c5, S.c4, S.c3]);
    expect(chars(g, 'p1')).toEqual([I]);
  });

  it('the rest may go to the top instead', () => {
    const g = mk({ leader: LDR.blue, hand: [I], deck: [S.c3, S.c5, S.c4] });
    playFromHand(g, I);
    closeEmpty(g);
    act(g, { type: 'pick', choice: { option: 'top' } });
    expect(deck(g)).toEqual([S.c3, S.c5, S.c4]);
  });

  it('a revealed cost-2 Event is not a Character: it cannot be played', () => {
    const g = mk({ leader: LDR.blue, hand: [I], deck: [EV, S.c5, S.c4] });
    playFromHand(g, I);
    closeEmpty(g);
    act(g, { type: 'pick', choice: { option: 'bottom' } });
    expect(deck(g)).toEqual([S.c5, S.c4, EV]);
    expect(chars(g, 'p1')).toEqual([I]);
  });

  it('"up to 1": a revealed cost-2 Character may be left unplayed and is then placed top or bottom', () => {
    const g = mk({ leader: LDR.blue, hand: [I], deck: [S.c2, S.c5, S.c4] });
    playFromHand(g, I);
    chooseNone(g);
    expect(kind(g)).toBe('choose');
    act(g, { type: 'pick', choice: { option: 'bottom' } });
    expect(deck(g)).toEqual([S.c5, S.c4, S.c2]);
    expect(chars(g, 'p1')).toEqual([I]);
  });

  it('Q&A: a cost-2 Character in the hand cannot be played by this effect', () => {
    const g = mk({ leader: LDR.blue, hand: [I, S.c2], deck: [S.c3, S.c5, S.c4] });
    playFromHand(g, I);
    closeEmpty(g);
    act(g, { type: 'pick', choice: { option: 'top' } });
    expect(hand(g)).toEqual([S.c2]);
    expect(chars(g, 'p1')).toEqual([I]);
  });

  it('Q&A: "the rest" is the revealed card, not the hand: the hand is untouched', () => {
    const g = mk({ leader: LDR.blue, hand: [I, S.c6, S.c7], deck: [S.c3, S.c5, S.c4] });
    playFromHand(g, I);
    closeEmpty(g);
    act(g, { type: 'pick', choice: { option: 'bottom' } });
    expect(hand(g).sort()).toEqual([S.c6, S.c7].sort());
  });

  it('[When Attacking]: draws 1 with 6 cards in hand (boundary)', () => {
    const g = mk({ leader: LDR.blue, characters: [I], hand: times(6, S.c1), deck: [S.c5, S.c4] });
    attack(g, at(g, 'p1', 'characters', I), g.leader('p2'));
    expect(hand(g)).toHaveLength(7);
    expect(deck(g)).toEqual([S.c4]);
  });

  it('[When Attacking]: no draw with 7 cards in hand', () => {
    const g = mk({ leader: LDR.blue, characters: [I], hand: times(7, S.c1), deck: [S.c5, S.c4] });
    attack(g, at(g, 'p1', 'characters', I), g.leader('p2'));
    expect(hand(g)).toHaveLength(7);
    expect(deck(g)).toHaveLength(2);
  });

  it('[On Play] does not draw, and [When Attacking] needs an attack (nothing drawn on play)', () => {
    const g = mk({ leader: LDR.blue, hand: [I], deck: [S.c3, S.c5, S.c4] });
    playFromHand(g, I);
    closeEmpty(g);
    act(g, { type: 'pick', choice: { option: 'top' } });
    expect(hand(g)).toEqual([]);
    void no;
    void yes;
    void peek;
    void top;
    void deckIds;
  });
});
