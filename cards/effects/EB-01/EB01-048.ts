import type { CardScript } from '../../src/dsl.ts';

/** EB01-048 Laboon. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const EB01_048: CardScript = {
  cardId: 'EB01-048',
  textHash: '0ce786fb0c1c46',
  verified: {
    source: 'cards/overrides/EB01-048.json (card text in cards/data)',
    date: '2026-12-18',
  },
  abilities: [
    {
      id: 'activate',
      label:
        "Rest this Character: give up to 1 of your opponent's Characters -4 cost during this turn",
      kind: 'activate',
      when: 'activateMain',
      cost: [
        {
          restSelf: true,
        },
      ],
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
              amount: -4,
              duration: 'thisTurn',
            },
          },
        },
      ],
    },
  ],
};
