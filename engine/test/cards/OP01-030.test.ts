/** OP01-030 In Two Years!! At the Sabaody Archipelago!!. */
import { describe, expect, it } from 'vitest';
import { dec, expectDecision, hand, none, pick, play, trash } from './helpers.ts';
import { canPick, cardsOf, finishOrder, mk, SHC, triggerVs, V, WANO } from './helpers-op01g2.ts';

const ID = 'OP01-030';
// Top 5: a red-or-not {Straw Hat Crew} Character x2, two others and a vanilla; the 6th is not looked at.
const DECK: string[] = [V.c1, SHC.c3, V.c2, SHC.c5, V.c4, V.c3, V.c5];

const run = (deck: string[] = DECK) => {
  const g = mk({ hand: [ID], deck });
  play(g, ID);
  return g;
};

describe('OP01-030 In Two Years!! At the Sabaody Archipelago!!', () => {
  it('[Main]: look at 5, add 1 {Straw Hat Crew} Character to your hand, the rest to the bottom', () => {
    const g = run();
    expectDecision(g, 'choose', 'p1');
    expect(canPick(g, g.find('p1', 'deck', SHC.c3))).toBe(true);
    expect(canPick(g, g.find('p1', 'deck', SHC.c5))).toBe(true);
    expect(canPick(g, g.find('p1', 'deck', V.c1))).toBe(false);
    pick(g, [g.find('p1', 'deck', SHC.c5)]);
    finishOrder(g);
    expect(hand(g, 'p1')).toEqual([SHC.c5]);
    const deck = cardsOf(g, 'p1', 'deck');
    expect(deck).toHaveLength(6);
    expect(deck.slice(0, 2)).toEqual([V.c3, V.c5]); // the unlooked cards are on top
    expect(trash(g, 'p1')).toEqual([ID]);
  });

  it('QA-OP01 Q21: any color: a non-red {Straw Hat Crew} Character can be taken', () => {
    // OP02-028 is a green {Straw Hat Crew} Character; the Leader is red.
    const g = run();
    expect(canPick(g, g.find('p1', 'deck', SHC.c3))).toBe(true);
  });

  it('QA-OP01 Q22: with nothing taken (up to 1) all 5 go to the bottom; a card past the fifth is not offered', () => {
    const g = run();
    none(g);
    finishOrder(g);
    expect(hand(g, 'p1')).toEqual([]);
    const deck = cardsOf(g, 'p1', 'deck');
    expect(deck).toHaveLength(7);
    expect(deck.slice(0, 2)).toEqual([V.c3, V.c5]);
  });

  it('with no {Straw Hat Crew} Character in the top 5 the choice is asked at max 0', () => {
    const g = run([V.c1, V.c2, V.c4, V.c3, V.c5, SHC.c3]);
    expect(dec(g)).toMatchObject({ kind: 'choose', max: 0 });
    none(g);
    finishOrder(g);
    expect(hand(g, 'p1')).toEqual([]);
  });

  it('only {Straw Hat Crew} Characters: a {Land of Wano} Character is not offered', () => {
    const g = run([WANO.c1, WANO.c3, V.c1, V.c2, SHC.c4, V.c5]);
    expect(canPick(g, g.find('p1', 'deck', WANO.c1))).toBe(false);
    expect(canPick(g, g.find('p1', 'deck', SHC.c4))).toBe(true);
  });

  it("[Trigger]: activates this card's [Main] effect", () => {
    const g = triggerVs(ID, { deck: DECK });
    g.act({ type: 'trigger', activate: true });
    expectDecision(g, 'choose', 'p1');
    pick(g, [g.find('p1', 'deck', SHC.c3)]);
    finishOrder(g);
    expect(hand(g, 'p1')).toContain(SHC.c3);
  });
});
