import type { CardScript } from '../../src/dsl.ts';

/** P-153 Portgas.D.Ace. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const P_153: CardScript = {
  cardId: 'P-153',
  textHash: '1a73f94d3fbaee',
  verified: {
    source: 'cards/overrides/P-153.json (card text in cards/data)',
    date: '2026-12-15',
  },
  abilities: [
    {
      id: 'on-play',
      label: "Give up to 2 of your opponent's Characters -3000 power during this turn",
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
                  upTo: 2,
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
