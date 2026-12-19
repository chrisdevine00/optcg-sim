/**
 * ST14-016 I Have My Crew!! (Black Event, cost 1, {Straw Hat Crew}).
 * "[Main] Draw 1 card. Then, up to 1 of your Characters gains +3 cost until the end of your
 *  opponent's next turn."
 * "[Trigger] K.O. up to 1 of your opponent's Characters with a cost of 3 or less."
 */
import { describe, expect, it } from 'vitest';
import {
  act,
  at,
  chars,
  choices,
  chooseNone,
  closeEmpty,
  costOf,
  deck,
  don,
  endTurn,
  hand,
  hitLeader,
  idle,
  kind,
  LDR,
  mk,
  offeredCards,
  pick,
  playFromHand,
  S,
  SH,
  trash,
  VN,
} from './helpers-st10-14-ind-g2.ts';

const EV = 'ST14-016';
const main = (mine: string[], opp: string[] = []) => {
  const g = mk(
    { leader: LDR.black, hand: [EV], characters: mine, deck: [S.c5, S.c4, S.c3, S.c2] },
    { characters: opp },
  );
  playFromHand(g, EV);
  return g;
};

describe('ST14-016 I Have My Crew!!', () => {
  it('[Main]: draws 1 card and gives the chosen Character +3 cost', () => {
    const g = main([S.c2]);
    expect(hand(g)).toEqual([S.c5]);
    pick(g, at(g, 'p1', 'characters', S.c2));
    expect(costOf(g, at(g, 'p1', 'characters', S.c2))).toBe(5);
    expect(deck(g)).toEqual([S.c4, S.c3, S.c2]);
    expect(trash(g, 'p1')).toEqual([EV]);
    expect(don(g, 'p1').rested).toBe(1);
  });

  it("any of my Characters can be chosen (not only Straw Hat Crew), but not the opponent's", () => {
    const g = main([S.c2, SH.navy2], [S.c3]);
    expect(offeredCards(g)).toEqual([S.c2, SH.navy2].sort());
  });

  it('"up to 1": may choose nothing, and the card is still drawn', () => {
    const g = main([S.c2]);
    chooseNone(g);
    expect(costOf(g, at(g, 'p1', 'characters', S.c2))).toBe(2);
    expect(hand(g)).toEqual([S.c5]);
  });

  it('with no Characters it still draws and nothing else is asked', () => {
    const g = main([]);
    closeEmpty(g);
    expect(hand(g)).toEqual([S.c5]);
    expect(idle(g)).toBe(true);
  });

  it('only one Character gets the bonus', () => {
    const g = main([S.c2, S.c3]);
    pick(g, at(g, 'p1', 'characters', S.c2));
    expect(costOf(g, at(g, 'p1', 'characters', S.c3))).toBe(3);
  });

  it("lasts through the opponent's next turn and ends when my next turn starts", () => {
    const g = main([S.c2]);
    pick(g, at(g, 'p1', 'characters', S.c2));
    endTurn(g);
    expect(kind(g)).toBe('main');
    expect(costOf(g, at(g, 'p1', 'characters', S.c2))).toBe(5);
    act(g, { type: 'endTurn' });
    expect(idle(g, 'p1')).toBe(true);
    expect(costOf(g, at(g, 'p1', 'characters', S.c2))).toBe(2);
  });

  it('a boosted 5-cost Character reaches 8 and triggers other 8-cost checks (ST14-006 Nami draws)', () => {
    const g = mk(
      { leader: LDR.black, hand: [EV, 'ST14-006'], characters: [SH.c5], deck: [S.c5, S.c4, S.c3] },
      {},
    );
    playFromHand(g, EV);
    pick(g, at(g, 'p1', 'characters', SH.c5));
    expect(costOf(g, at(g, 'p1', 'characters', SH.c5))).toBe(8);
    const before = hand(g).length;
    playFromHand(g, 'ST14-006');
    expect(hand(g).length).toBe(before - 1 + 1);
  });

  const trig = (opp: string[]) => {
    const g = mk(
      { leader: LDR.black, life: [EV, VN.mohji, VN.mohji] },
      { characters: [S.c6, ...opp] },
      'p2',
    );
    hitLeader(g, at(g, 'p2', 'characters', S.c6));
    return g;
  };

  it('[Trigger]: K.O.s an opponent Character with cost 3 or less (a cost-4 one is not offered)', () => {
    const g = trig([S.c4, S.c3]);
    expect(kind(g)).toBe('trigger');
    act(g, { type: 'trigger', activate: true });
    expect(offeredCards(g)).toEqual([S.c3]);
    pick(g, at(g, 'p2', 'characters', S.c3));
    expect(chars(g, 'p2').sort()).toEqual([S.c4, S.c6].sort());
  });

  it('[Trigger]: no draw and no DON!! cost; "up to 1" may K.O. nothing', () => {
    const g = trig([S.c3]);
    act(g, { type: 'trigger', activate: true });
    chooseNone(g);
    expect(chars(g, 'p2')).toHaveLength(2);
    expect(don(g, 'p1').rested).toBe(0);
    expect(g.zone('p1', 'hand').map((c) => c.card)).toEqual([]);
    void choices;
  });
});
