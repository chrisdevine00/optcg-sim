import type { CardScript } from '../../src/dsl.ts';

/** OP01-115 Elephant's Marchoo. Scripted from the verified text in cards/data (docs/research/OP-01-scripting-g5.md). */
export const OP01_115: CardScript = {
  cardId: 'OP01-115',
  textHash: '1e3dda61308f31',
  verified: {
    source:
      'cards/overrides/OP01-115.json (Limitless OP-01 text page, official card list, card text in cards/data)',
    date: '2026-12-19',
  },
  abilities: [
    {
      id: 'main',
      label:
        "K.O. up to 1 of your opponent's Characters with a cost of 2 or less; then add up to 1 DON!! from your DON!! deck and set it as active",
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
        { do: { addDon: [{ n: 1, state: 'active', upTo: true }] } },
      ],
    },
    {
      id: 'trigger',
      label: "Activate this card's [Main] effect",
      kind: 'trigger',
      effect: [{ do: { activate: { ability: 'main', of: 'self' } } }],
    },
  ],
  rulings: [
    'QA-OP01 Q94: the [Main] can be activated with an empty DON!! deck',
    'reading: "then" is sequential, the DON!! is added even when nothing was K.O.\'d',
  ],
};
