import type { CardScript } from '../../src/dsl.ts';

/** ST08-015 Gum-Gum Pistol. Scripted from the verified text in cards/data (docs/research/ST-01-09-scripting-g5.md). */
export const ST08_015: CardScript = {
  cardId: 'ST08-015',
  textHash: '059eadae3a1016',
  verified: {
    source:
      'cards/overrides/ST08-015.json (official card list and Limitless, card text in cards/data)',
    date: '2026-12-19',
  },
  abilities: [
    {
      id: 'main',
      label: "K.O. up to 1 of your opponent's Characters with a cost of 2 or less",
      kind: 'activate',
      when: 'main',
      effect: [
        {
          do: {
            ko: {
              from: 'characters',
              owner: 'opponent',
              filter: { cost: { lte: 2 } },
              pick: { upTo: 1 },
            },
          },
        },
      ],
    },
    {
      id: 'trigger',
      label: 'Draw 1 card',
      kind: 'trigger',
      effect: [{ do: { draw: 1 } }],
    },
  ],
};
