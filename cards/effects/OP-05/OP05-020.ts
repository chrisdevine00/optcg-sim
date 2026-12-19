import type { CardScript } from '../../src/dsl.ts';

/** OP05-020 Four Thousand-Brick Fist. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const OP05_020: CardScript = {
  cardId: 'OP05-020',
  textHash: '0f35d17a8355d8',
  verified: {
    source: 'cards/overrides/OP05-020.json (card text in cards/data)',
    date: '2026-12-18',
  },
  abilities: [
    {
      id: 'main',
      label:
        "Up to 1 of your Leader or Characters gains +2000 power this turn; then K.O. up to 1 of your opponent's Characters with 2000 power or less",
      kind: 'activate',
      when: 'main',
      effect: [
        {
          do: {
            power: {
              target: { from: ['leader', 'characters'], owner: 'you', pick: { upTo: 1 } },
              amount: 2000,
              duration: 'thisTurn',
            },
          },
        },
        {
          do: {
            ko: {
              from: 'characters',
              owner: 'opponent',
              filter: { power: { lte: 2000 } },
              pick: { upTo: 1 },
            },
          },
        },
      ],
    },
    {
      id: 'trigger',
      label: 'Up to 1 of your Leader or Characters gains +1000 power this turn',
      kind: 'trigger',
      effect: [
        {
          do: {
            power: {
              target: { from: ['leader', 'characters'], owner: 'you', pick: { upTo: 1 } },
              amount: 1000,
              duration: 'thisTurn',
            },
          },
        },
      ],
    },
  ],
  rulings: [
    'Reading: "Then, K.O." is not "If you do": the K.O. happens whether or not a power target was chosen',
  ],
};
