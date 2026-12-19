import type { CardScript } from '../../src/dsl.ts';

/** OP06-040 Shark Arrows. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const OP06_040: CardScript = {
  cardId: 'OP06-040',
  textHash: '0273f558520185',
  verified: {
    source: 'cards/overrides/OP06-040.json (Limitless page, cross-checked)',
    date: '2026-12-18',
  },
  abilities: [
    {
      id: 'main',
      label: "K.O. up to 2 of your opponent's rested Characters with a cost of 3 or less",
      kind: 'activate',
      when: 'main',
      effect: [
        {
          do: {
            ko: {
              from: 'characters',
              owner: 'opponent',
              filter: { all: [{ state: 'rested' }, { cost: { lte: 3 } }] },
              pick: { upTo: 2 },
            },
          },
        },
      ],
    },
    {
      id: 'trigger',
      label: "Activate this card's [Main] effect",
      kind: 'trigger',
      effect: [{ do: { activate: { ability: 'main', of: 'self' } } }],
    },
  ],
};
