import type { CardScript } from '../../src/dsl.ts';

/** OP02-016 Magura. Scripted from the verified text in cards/data (OP-02 group 1). */
export const OP02_016: CardScript = {
  cardId: 'OP02-016',
  textHash: '0e0affce991cd5',
  verified: {
    source: 'cards/overrides/OP02-016.json (Limitless cross-check, card text in cards/data)',
    date: '2026-12-18',
  },
  abilities: [
    {
      id: 'on-play',
      label: 'Up to 1 of your red Characters with a cost of 1 gains +3000 power during this turn',
      kind: 'auto',
      when: ['onPlay'],
      effect: [
        {
          do: {
            power: {
              target: {
                from: 'characters',
                owner: 'you',
                filter: {
                  all: [{ category: ['Character'] }, { color: 'Red' }, { cost: { eq: 1 } }],
                },
                pick: { upTo: 1 },
              },
              amount: 3000,
              duration: 'thisTurn',
            },
          },
        },
      ],
    },
  ],
  rulings: ['reading: Magura (red, cost 1) may target herself; cost is the current cost'],
};
