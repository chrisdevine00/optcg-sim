/**
 * Bandai's official ST14 Q&A (qa_st-14.pdf), checked against the engine. One `it` per ruling, named
 * `Q<n>` after the row in docs/research/qa-audit/qa_st-14.json.
 */
import { describe, expect, it } from 'vitest';
import { game, PLAIN_BLUE, PLAIN_PURPLE } from '../cards/helpers.ts';

/** OP15-089 Franky: Black, {Straw Hat Crew}, cost 5, no text. */
const BLACK_SHC = 'OP15-089';

describe('ST14-017 Thousand Sunny', () => {
  it('Q9: the +1 cost applies to black {Straw Hat Crew} Characters on your field, not to those in hand or trash', () => {
    const g = game(
      {
        leader: PLAIN_PURPLE,
        stage: 'ST14-017',
        hand: [BLACK_SHC],
        trash: [BLACK_SHC],
        characters: [BLACK_SHC],
      },
      { leader: PLAIN_BLUE },
    );
    expect(g.card(g.find('p1', 'characters', BLACK_SHC)).cost).toBe(6);
    expect(g.card(g.find('p1', 'hand', BLACK_SHC)).cost).toBe(5);
    expect(g.card(g.find('p1', 'trash', BLACK_SHC)).cost).toBe(5);
  });
});
