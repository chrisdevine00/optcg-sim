import type { CardScript } from '../../src/dsl.ts';

/** EB01-004 Koza. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const EB01_004: CardScript = {
  cardId: 'EB01-004',
  textHash: '1cc0da24cfece4',
  verified: {
    source: 'cards/overrides/EB01-004.json (card text in cards/data)',
    date: '2026-12-18',
  },
  abilities: [
    {
      id: 'when-attacking',
      label:
        "You may give your active Leader -5000 power: give up to 1 of your opponent's Characters -3000 power",
      kind: 'auto',
      when: ['whenAttacking'],
      cost: [
        {
          power: {
            target: {
              from: 'leader',
              owner: 'you',
              filter: {
                state: 'active',
              },
              pick: {
                exactly: 1,
              },
            },
            amount: -5000,
            duration: 'thisTurn',
          },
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
              amount: -3000,
              duration: 'thisTurn',
            },
          },
        },
      ],
    },
  ],
};
