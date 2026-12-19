import type { CardScript } from '../../src/dsl.ts';

/** OP07-101 Shaka. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const OP07_101: CardScript = {
  cardId: 'OP07-101',
  textHash: '0485deb3ce9abb',
  verified: {
    source: 'cards/overrides/OP07-101.json (card text in cards/data)',
    date: '2026-12-18',
  },
  keywords: ['Blocker'],
  abilities: [
    {
      id: 'trigger',
      kind: 'trigger',
      label: 'If your Leader is [Vegapunk], play this card',
      effect: [
        {
          if: {
            leader: {
              name: 'Vegapunk',
            },
          },
          then: [
            {
              do: {
                play: {
                  what: {
                    from: 'self',
                    owner: 'you',
                  },
                },
              },
            },
          ],
        },
      ],
    },
  ],
};
