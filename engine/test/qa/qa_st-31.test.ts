/**
 * Bandai's official ST31 Q&A (qa_st-31.pdf), checked against the engine. One `it` per ruling, named
 * `Q<n>` after the row in docs/research/qa-audit/qa_st-31.json.
 */
import { describe, expect, it } from 'vitest';
import { withAbilities, type Ability } from '../../src/testing.ts';
import { dec, game, hand, pick, play, PLAIN_BLUE, V } from '../cards/helpers.ts';
import { donArea, SHC_LEADER } from '../cards/helpers-stg1.ts';

describe('ST31-002 Jinbe', () => {
  it('Q1: the [On Play] can play ST31-005 Thousand Sunny (a Stage with a cost of 1)', () => {
    const g = game(
      { leader: SHC_LEADER, hand: ['ST31-002', 'ST31-005'], deck: [V.c1, V.c2], ...donArea(5) },
      { leader: PLAIN_BLUE },
    );
    play(g, 'ST31-002');
    pick(g, [g.find('p1', 'hand', 'ST31-005')]);
    expect(g.zone('p1', 'stage').map((c) => c.card)).toEqual(['ST31-005']);
    expect(hand(g, 'p1')).toEqual([V.c1]);
  });
});

describe('ST31-003 Brook', () => {
  const ID = 'ST31-003';

  it("Q3: if p2's [When Attacking] removes a Character with given DON!! and the total drops below 3, Brook can no longer block that attack", () => {
    const g = game(
      {
        leader: { card: SHC_LEADER, don: 1 },
        characters: [ID, { card: V.c1, don: 2 }],
      },
      { leader: PLAIN_BLUE, characters: [V.c7] },
      { turn: 4, activePlayer: 'p2' },
    );
    const brook = g.find('p1', 'characters', ID);
    expect(g.card(brook).keywords).toContain('Blocker');
    g.state = withAbilities(g.state, V.c7, [
      {
        id: 'wa',
        kind: 'auto',
        when: ['whenAttacking'],
        effect: [
          {
            do: {
              ko: {
                from: 'characters',
                owner: 'opponent',
                filter: { cost: { lte: 1 } },
                pick: { exactly: 1 },
              },
            },
          },
        ],
      } as unknown as Ability,
    ]);
    g.act({ type: 'attack', attacker: g.find('p2', 'characters', V.c7), target: g.leader('p1') });
    if (dec(g)?.kind === 'choose') pick(g, [g.find('p1', 'characters', V.c1)]);
    expect(g.zone('p1', 'characters').map((c) => c.card)).toEqual([ID]);
    expect(g.card(brook).keywords).not.toContain('Blocker');
    expect(g.isLegal({ type: 'block', blocker: brook, player: 'p1' })).toBe(false);
  });
});

describe('ST31-004 Monkey.D.Luffy', () => {
  it('Q4: the 3 given DON!! needed for [Rush] count those on this Character, other Characters and the Leader together', () => {
    const g = game(
      {
        leader: { card: SHC_LEADER, don: 1 },
        characters: [
          { card: 'ST31-004', don: 1, playedThisTurn: true },
          { card: V.c1, don: 1 },
        ],
      },
      { leader: PLAIN_BLUE },
    );
    expect(g.card(g.find('p1', 'characters', 'ST31-004')).keywords).toContain('Rush');
    const h = game(
      {
        leader: { card: SHC_LEADER, don: 1 },
        characters: [{ card: 'ST31-004', don: 1, playedThisTurn: true }],
      },
      { leader: PLAIN_BLUE },
    );
    expect(h.card(h.find('p1', 'characters', 'ST31-004')).keywords).not.toContain('Rush');
  });
});
