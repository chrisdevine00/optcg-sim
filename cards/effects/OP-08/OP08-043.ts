import type { CardScript } from '../../src/dsl.ts';

/**
 * OP08-043 Edward.Newgate. Scripted from the verified text in cards/data (effect-dsl.md E-D1).
 * The attack tax is the OP-08 wave G1 restriction `attackCost` (reading R4 of
 * docs/research/m6b-audit/OP-08.md: paid by the attacking player at each attack, before [When
 * Attacking]; fewer than 2 cards in hand, no attack, official OP-11 Q&A OP11-058 Q29). "Select all"
 * fixes the set when the [On Play] resolves: a Character played later attacks freely (official
 * OP-08 Q&A Q9), and the Life count is read only then (Q10).
 */
export const OP08_043: CardScript = {
  cardId: 'OP08-043',
  textHash: '14b9e7faece506',
  verified: {
    source: 'cards/overrides/OP08-043.json (card text in cards/data)',
    date: '2026-12-18',
  },
  abilities: [
    {
      id: 'on-play',
      label:
        "If your Leader is Whitebeard Pirates and you have 2 or less Life, until the end of your opponent's next turn their current Characters can attack only by trashing 2 cards from hand",
      kind: 'auto',
      when: ['onPlay'],
      conditions: [
        { leader: { typeIncludes: 'Whitebeard Pirates' } },
        { cmp: [{ life: 'you' }, '<=', 2] },
      ],
      effect: [
        {
          do: {
            restrict: {
              target: { from: 'characters', owner: 'opponent' },
              what: {
                attackCost: [{ trash: { from: 'hand', owner: 'you', pick: { exactly: 2 } } }],
              },
              duration: 'untilEndOfOpponentsNextTurn',
            },
          },
        },
      ],
    },
  ],
};
