/**
 * Bandai's official ST01 to ST04 Q&A (qa_st-01-st-04.pdf), checked against the engine. One `it` per
 * ruling, named `Q<n>` after the row in docs/research/qa-audit/qa_st-01-st-04.json.
 */
import { describe, expect, it } from 'vitest';
import { queries } from '@optcg/engine';
import {
  BLUE,
  dec,
  don,
  expectDecision,
  game,
  option,
  pick,
  play,
  PLAIN_BLUE,
  PLAIN_PURPLE,
  PURPLE,
  times,
  V,
} from '../cards/helpers.ts';
import { activate, cardsIn, finishOrder, mk } from '../cards/helpers-st29old.ts';

describe('ST01-011 Brook', () => {
  const setup = () =>
    game(
      {
        leader: PLAIN_PURPLE,
        hand: ['ST01-011'],
        characters: [V.c3],
        costArea: { active: 2, rested: 0 },
      },
      { leader: PLAIN_BLUE },
    );

  it('Q7: only 1 rested DON!! card can be given ("up to 2" allows fewer)', () => {
    const g = setup();
    play(g, 'ST01-011');
    option(g, '1');
    pick(g, [g.leader('p1')]);
    expect(g.card(g.leader('p1')).don).toBe(1);
    expect(don(g, 'p1')).toMatchObject({ rested: 1, given: 1 });
  });

  it('Q8: the DON!! cannot be split between the Leader and a Character, or two Characters', () => {
    const g = setup();
    play(g, 'ST01-011');
    option(g, '2');
    // One target is chosen for all the DON!! given.
    const d = expectDecision(g, 'choose', 'p1');
    expect(d.max).toBe(1);
    pick(g, [g.find('p1', 'characters', V.c3)]);
    expectDecision(g, 'main', 'p1');
    expect(g.card(g.find('p1', 'characters', V.c3)).don).toBe(2);
    expect(g.card(g.leader('p1')).don).toBe(0);
    expect(g.card(g.find('p1', 'characters', 'ST01-011')).don).toBe(0);
  });
});

describe('ST02-007 Jewelry Bonney', () => {
  const ID = 'ST02-007';

  it('Q20: with no {Supernovas} card among the 5, all 5 go to the bottom of the deck in any order', () => {
    const top5 = [PURPLE, BLUE, V.c1, V.c2, V.c3];
    const g = mk({
      characters: [ID],
      deck: [...top5, V.c4, V.c5] as never,
      costArea: { active: 3, rested: 0 },
    });
    activate(g, g.find('p1', 'characters', ID), 'search');
    // Nothing can be added: the choice offers no card (an empty pick), then the order of the bottom.
    expect(dec(g)).toMatchObject({ kind: 'choose', max: 0 });
    g.act({ type: 'done' });
    finishOrder(g);
    expectDecision(g, 'main', 'p1');
    const deck = cardsIn(g, 'p1', 'deck');
    expect(deck.slice(0, 2)).toEqual([V.c4, V.c5]);
    expect([...deck.slice(2)].sort()).toEqual([...top5].sort());
    expect(queries.zone(g.state, 'p1', 'hand')).toHaveLength(0);
  });

  it('Q21: the "rest this Character" cost can be paid the turn it is played (an [Activate: Main] has no summoning sickness)', () => {
    const g = mk({
      characters: [{ card: ID, playedThisTurn: true }],
      deck: times(6, BLUE) as never,
      costArea: { active: 3, rested: 0 },
    });
    activate(g, g.find('p1', 'characters', ID), 'search');
    expect(g.card(g.find('p1', 'characters', ID)).rested).toBe(true);
  });
});
