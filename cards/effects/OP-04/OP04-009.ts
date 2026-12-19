import type { CardScript } from '../../src/dsl.ts';

/** OP04-009. Scripted from the verified text in cards/data (docs/research/OP-04-scripting-g1.md). */
export const OP04_009: CardScript = {
  cardId: 'OP04-009',
  textHash: '166b0390398701',
  verified: {
    source: 'cards/overrides/OP04-009.json (official OP-04 card list, card text in cards/data)',
    date: '2026-12-19',
  },
  abilities: [
    {
      id: 'when-attacking',
      label:
        "You may give your 1 active Leader -5000 power: return this Character to the owner's hand at the end of this turn",
      kind: 'auto',
      when: ['whenAttacking'],
      cost: [
        {
          power: {
            target: {
              from: 'leader',
              owner: 'you',
              filter: { state: 'active' },
              pick: { exactly: 1 },
            },
            amount: -5000,
            duration: 'thisTurn',
          },
        },
      ],
      effect: [
        {
          delayed: { at: 'endOfThisTurn' },
          do: [
            {
              do: {
                move: {
                  what: {
                    from: 'characters',
                    owner: 'you',
                    filter: { isSelf: true },
                    pick: { exactly: 1 },
                  },
                  to: { zone: 'hand' },
                },
              },
            },
          ],
        },
      ],
    },
  ],
  rulings: [
    'QA-OP04 Q7: payable with a Leader at 0 power',
    'R7: a delayed return at the end of the turn; only if the same Character is still on the field',
  ],
};
