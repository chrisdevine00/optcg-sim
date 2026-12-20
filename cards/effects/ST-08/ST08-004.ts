import type { CardScript } from '../../src/dsl.ts';

/** ST08-004 Koby. Scripted from the verified text in cards/data (docs/research/ST-01-09-scripting-g5.md). */
export const ST08_004: CardScript = {
  cardId: 'ST08-004',
  textHash: '182db26b12546f',
  verified: {
    source:
      'cards/overrides/ST08-004.json (official card list and Limitless, card text in cards/data)',
    date: '2026-12-19',
  },
  abilities: [
    {
      id: 'activate',
      label:
        "You may rest this Character: K.O. up to 1 of your opponent's Characters with a cost of 2 or less",
      kind: 'activate',
      when: 'activateMain',
      cost: [{ restSelf: true }],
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
  ],
};
