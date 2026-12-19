import type { CardScript } from '../../src/dsl.ts';

/** EB01-006 Tony Tony.Chopper. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const EB01_006: CardScript = {
  cardId: 'EB01-006',
  textHash: '0cb7af96c0ecb9',
  verified: {
    source: 'cards/overrides/EB01-006.json (card text in cards/data)',
    date: '2026-12-18',
  },
  keywords: ['Blocker'],
  abilities: [
    {
      id: 'when-attacking',
      label: "[DON!! x2] Give up to 1 of your opponent's Characters -3000 power",
      kind: 'auto',
      when: ['whenAttacking'],
      conditions: [
        {
          donGiven: 2,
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
