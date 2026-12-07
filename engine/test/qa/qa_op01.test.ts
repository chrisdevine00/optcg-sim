/**
 * Bandai's official OP01 Q&A (qa_op01.pdf), checked against the engine. One `it` per ruling, named
 * `Q<n>` after the row in docs/research/qa-audit/qa_op01.json.
 */
import { describe, expect, it } from 'vitest';
import {
  accept,
  dec,
  none,
  decline,
  expectDecision,
  game,
  hand,
  PLAIN_BLUE,
  pick,
  play,
  PURPLE,
  BLUE,
  V,
} from '../cards/helpers.ts';
import { cardsOf, donArea, finishOrder, SHC, SHC_LEADER } from '../cards/helpers-luffyace.ts';

describe('OP01-016 Nami', () => {
  const NAMI = 'OP01-016';
  const start = (deck: string[]) =>
    game({ leader: SHC_LEADER, hand: [NAMI], deck, ...donArea(1) }, { leader: PLAIN_BLUE });

  it('Q11: a {Straw Hat Crew} card of another color than red can be added (only the type matters)', () => {
    // SHC.zoro4 OP02-043 is green and {Straw Hat Crew}.
    const g = start([PURPLE, SHC.zoro4, PURPLE, PURPLE, PURPLE, PURPLE]);
    play(g, NAMI);
    expectDecision(g, 'choose', 'p1');
    pick(g, [g.find('p1', 'deck', SHC.zoro4)]);
    expect(hand(g, 'p1')).toEqual([SHC.zoro4]);
  });

  it('Q12: with no card to add, all 5 looked-at cards go to the bottom of the deck in any order', () => {
    const top5 = [PURPLE, BLUE, V.c1, V.c2, V.c3];
    const g = start([...top5, V.c4, V.c5]);
    play(g, NAMI);
    // Nothing can be added: the choice offers no card.
    expect(dec(g)).toMatchObject({ kind: 'choose', max: 0 });
    none(g);
    finishOrder(g);
    expectDecision(g, 'main', 'p1');
    expect(hand(g, 'p1')).toEqual([]);
    const deck = cardsOf(g, 'p1', 'deck');
    expect(deck).toHaveLength(7);
    expect(deck.slice(0, 2)).toEqual([V.c4, V.c5]);
    expect(deck.slice(2).sort()).toEqual([...top5].sort());
  });

  it('Q13: with 4 or less cards in the deck you look at all of them, and the game is not lost for an empty deck', () => {
    const g = start([SHC.zoro4, PURPLE, BLUE, V.c1]);
    play(g, NAMI);
    expectDecision(g, 'choose', 'p1');
    pick(g, [g.find('p1', 'deck', SHC.zoro4)]);
    finishOrder(g);
    expectDecision(g, 'main', 'p1');
    expect(hand(g, 'p1')).toEqual([SHC.zoro4]);
    expect(cardsOf(g, 'p1', 'deck')).toHaveLength(3);
    expect(g.eventsOfType('GameEnded')).toHaveLength(0);
  });

  it('Q14: a card named [Nami] such as ST01-007 cannot be added', () => {
    const g = start([PURPLE, 'ST01-007', SHC.zoro4, PURPLE, PURPLE, PURPLE]);
    play(g, NAMI);
    expectDecision(g, 'choose', 'p1');
    const offered = g
      .legal()
      .flatMap((a) => (a.type === 'pick' && typeof a.choice === 'string' ? [a.choice] : []));
    expect(offered).toEqual([g.find('p1', 'deck', SHC.zoro4)]);
  });
});

describe('OP01-055 You Can Be My Samurai!!', () => {
  const ID = 'OP01-055';

  it('Q38: Characters played this turn can be rested for the cost', () => {
    const g = game(
      { leader: SHC_LEADER, hand: [V.c1, V.c1, ID], deck: [BLUE, PURPLE, BLUE], ...donArea(3) },
      { leader: PLAIN_BLUE },
    );
    play(g, V.c1);
    play(g, V.c1);
    play(g, ID);
    accept(g);
    expect(g.zone('p1', 'characters').every((c) => c.rested)).toBe(true);
    expect(hand(g, 'p1')).toHaveLength(2);
  });

  it('Q39: the Event can be played without paying the cost, but nothing happens', () => {
    const g = game(
      { leader: SHC_LEADER, hand: [ID], characters: [V.c1], deck: [BLUE, PURPLE], ...donArea(1) },
      { leader: PLAIN_BLUE },
    );
    expect(g.isLegal({ type: 'playCard', card: g.find('p1', 'hand', ID), player: 'p1' })).toBe(
      true,
    );
    play(g, ID);
    decline(g);
    expect(hand(g, 'p1')).toEqual([]);
    expect(cardsOf(g, 'p1', 'trash')).toEqual([ID]);
    expect(g.card(g.find('p1', 'characters', V.c1)).rested).toBe(false);
  });
});
