import type { CardScript } from '../../src/dsl.ts';

/** OP08-087 Scratchmen Apoo. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const OP08_087: CardScript = {
  cardId: 'OP08-087',
  textHash: '16afc457b8f923',
  verified: {
    source: 'cards/overrides/OP08-087.json (card text in cards/data)',
    date: '2026-12-18',
  },
  keywords: ['Blocker'],
  abilities: [
    {
      id: 'activate',
      label: "Give up to 1 of your opponent's Characters -1 cost during this turn",
      kind: 'activate',
      when: 'activateMain',
      oncePerTurn: true,
      effect: [
        {
          do: {
            cost: {
              target: {
                from: 'characters',
                owner: 'opponent',
                pick: {
                  upTo: 1,
                },
              },
              amount: -1,
              duration: 'thisTurn',
            },
          },
        },
      ],
    },
  ],
};
