import type { CardScript } from '../../src/dsl.ts';

/** ST37-006 Portgas.D.Ace. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const ST37_006: CardScript = {
  cardId: 'ST37-006',
  textHash: '080e2a1ba1bf8d',
  verified: {
    source: 'cards/overrides/ST37-006.json (card text in cards/data)',
    date: '2026-12-15',
  },
  keywords: ['Blocker'],
  abilities: [
    {
      id: 'on-play',
      label: "Give up to 1 of your opponent's Characters -3000 power during this turn",
      kind: 'auto',
      when: ['onPlay'],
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
