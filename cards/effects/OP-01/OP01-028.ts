import type { CardScript } from '../../src/dsl.ts';

/** OP01-028 Green Star Rafflesia. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const OP01_028: CardScript = {
  cardId: 'OP01-028',
  textHash: '0facef92e4de48',
  verified: {
    source: 'cards/overrides/OP01-028.json (Limitless cross-check, card text in cards/data)',
    date: '2026-12-19',
  },
  abilities: [
    {
      id: 'counter',
      label:
        "[Counter] Give up to 1 of your opponent's Leader or Character cards -2000 power during this turn",
      kind: 'activate',
      when: 'counter',
      effect: [
        {
          do: {
            power: {
              target: { from: ['leader', 'characters'], owner: 'opponent', pick: { upTo: 1 } },
              amount: -2000,
              duration: 'thisTurn',
            },
          },
        },
      ],
    },
    {
      id: 'trigger',
      kind: 'trigger',
      effect: [{ do: { activate: { ability: 'counter', of: 'self' } } }],
      label: "[Trigger] Activate this card's [Counter] effect",
    },
  ],
};
