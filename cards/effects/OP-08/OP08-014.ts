import type { CardScript } from '../../src/dsl.ts';

/** OP08-014 Wapol. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const OP08_014: CardScript = {
  cardId: 'OP08-014',
  textHash: '0973de195a3873',
  verified: {
    source: 'cards/overrides/OP08-014.json (card text in cards/data)',
    date: '2026-12-18',
  },
  abilities: [
    {
      id: 'when-attacking',
      label:
        "[DON!! x1] Give up to 1 opponent's Characters -2000 power this turn; then this Character gains +2000 power until the end of your opponent's next turn",
      kind: 'auto',
      when: ['whenAttacking'],
      conditions: [
        {
          donGiven: 1,
        },
      ],
      effect: [
        {
          do: {
            power: {
              target: {
                from: 'characters',
                owner: 'opponent',
                pick: {
                  upTo: 1,
                },
              },
              amount: -2000,
              duration: 'thisTurn',
            },
          },
        },
        {
          do: {
            power: {
              target: {
                from: 'self',
                owner: 'you',
              },
              amount: 2000,
              duration: 'untilEndOfOpponentsNextTurn',
            },
          },
        },
      ],
    },
  ],
  rulings: [
    'QA-OP08 Q3: the +2000 happens even when the opponent has no Character (the Then follows an up-to-1 pick)',
  ],
};
