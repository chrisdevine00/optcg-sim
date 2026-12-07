/**
 * Bandai's official ST22 Q&A (qa_st-22.pdf), checked against the engine. One `it` per ruling, named
 * `Q<n>` after the row in docs/research/qa-audit/qa_st-22.json.
 */
import { describe, expect, it } from 'vitest';
import { withAbilities, type Ability } from '../../src/testing.ts';
import { dec, expectDecision, V } from '../cards/helpers.ts';
import { counterStep, useCounter } from '../cards/helpers-luffyace.ts';
import { activateAb, at, canActivate, deckOf, mk, OTHER_LEADER } from '../cards/helpers-lfb.ts';
import { cardsIn, mk as mkBoard } from '../cards/helpers-prbst.ts';

describe('ST22-002 Izo', () => {
  // Izo's cost is "trash this Character", which cannot be paid once he has left the field.
  it("Q1: if the attacker's [When Attacking] K.O.s Izo, his [On Your Opponent's Attack] cannot be activated", () => {
    const g = mkBoard(
      { characters: ['ST22-002'], hand: [V.c1] },
      { characters: [V.c4] },
      {
        turn: 4,
        activePlayer: 'p2',
      },
    );
    g.state = withAbilities(g.state, V.c4, [
      {
        id: 'wa',
        kind: 'auto',
        when: ['whenAttacking'],
        effect: [{ do: { ko: { from: 'characters', owner: 'opponent', pick: { exactly: 1 } } } }],
      } as unknown as Ability,
    ]);
    g.act({ type: 'attack', attacker: g.find('p2', 'characters', V.c4), target: g.leader('p1') });
    expect(cardsIn(g, 'p1', 'characters')).toEqual([]);
    expect(dec(g)?.kind).toBe('block');
  });
});

describe('ST22-007 Squard', () => {
  it('Q7: a revealed card that is not {Whitebeard Pirates} goes back on top of the deck (nothing else moves)', () => {
    const g = mk({
      characters: ['ST22-007'],
      deck: [V.c4, V.c2, V.c3] as never,
      costArea: { active: 3, rested: 2 },
    });
    expect(canActivate(g, at(g, 'p1', 'characters', 'ST22-007'), 'give-don')).toBe(true);
    activateAb(g, at(g, 'p1', 'characters', 'ST22-007'), 'give-don');
    expect(g.eventsOfType('CardRevealed').at(-1)).toMatchObject({ card: V.c4 });
    expect(deckOf(g, 'p1').slice(0, 3)).toEqual([V.c4, V.c2, V.c3]);
  });
});

describe('ST22-012 Marco', () => {
  it('Q8: a revealed card that is not {Whitebeard Pirates} goes back on top of the deck', () => {
    const g = mk(
      { characters: ['ST22-012'], deck: [V.c4, V.c1, V.c2] as never },
      { leader: 'ST03-001' },
    );
    g.act({
      type: 'attack',
      attacker: g.find('p1', 'characters', 'ST22-012'),
      target: g.leader('p2'),
    });
    expect(g.eventsOfType('CardRevealed').at(-1)).toMatchObject({ card: V.c4 });
    expect(deckOf(g, 'p1').slice(0, 3)).toEqual([V.c4, V.c1, V.c2]);
    expect(g.power(g.find('p1', 'characters', 'ST22-012'))).toBe(5000);
  });
});

describe('ST22-016 Take That Back!! Take Back What You Said!!', () => {
  it('Q9: a revealed card that is not {Whitebeard Pirates} goes back on top of the deck', () => {
    const g = counterStep(
      {
        leader: OTHER_LEADER,
        characters: [V.c1] as never,
        hand: ['ST22-016'],
        deck: [V.c4, V.c2, V.c3] as never,
        costArea: { active: 3, rested: 0 },
      },
      {},
    );
    useCounter(g, 'ST22-016');
    expect(g.eventsOfType('CardRevealed').at(-1)).toMatchObject({ card: V.c4 });
    expect(deckOf(g, 'p1').slice(0, 3)).toEqual([V.c4, V.c2, V.c3]);
    expectDecision(g, 'counter', 'p1');
    expect(g.power(g.leader('p1'))).toBe(5000);
  });
});
