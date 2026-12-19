import type { CardScript } from '../../src/dsl.ts';

/** OP03-038 Deathly Poison Gas Bomb MH5. Scripted from the verified text in cards/data (docs/research/OP-03-scripting-g2.md). */
export const OP03_038: CardScript = {
  cardId: 'OP03-038',
  textHash: '113e293a13b0e2',
  verified: {
    source: 'cards/overrides/OP03-038.json (official OP-03 card list, card text in cards/data)',
    date: '2026-12-19',
  },
  abilities: [
    {
      id: 'main',
      label: "[Main] Rest up to 2 of your opponent's Characters with a cost of 2 or less",
      kind: 'activate',
      when: 'main',
      effect: [
        {
          do: {
            rest: {
              from: 'characters',
              owner: 'opponent',
              filter: { cost: { lte: 2 } },
              pick: { upTo: 2 },
            },
          },
        },
      ],
    },
    {
      id: 'trigger',
      label: "[Trigger] Rest up to 1 of your opponent's Characters with a cost of 5 or less",
      kind: 'trigger',
      effect: [
        {
          do: {
            rest: {
              from: 'characters',
              owner: 'opponent',
              filter: { cost: { lte: 5 } },
              pick: { upTo: 1 },
            },
          },
        },
      ],
    },
  ],
};
