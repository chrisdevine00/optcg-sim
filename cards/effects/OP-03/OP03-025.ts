import type { CardScript } from '../../src/dsl.ts';

/** OP03-025 Krieg. Scripted from the verified text in cards/data (docs/research/OP-03-scripting-g2.md). */
export const OP03_025: CardScript = {
  cardId: 'OP03-025',
  textHash: '07a7f29c7a4edb',
  verified: {
    source: 'cards/overrides/OP03-025.json (official OP-03 card list, card text in cards/data)',
    date: '2026-12-19',
  },
  abilities: [
    {
      id: 'on-play',
      label:
        "[On Play] You may trash 1 card from your hand: K.O. up to 2 of your opponent's rested Characters with a cost of 4 or less",
      kind: 'auto',
      when: ['onPlay'],
      cost: [{ trash: { from: 'hand', owner: 'you', pick: { exactly: 1 } } }],
      effect: [
        {
          do: {
            ko: {
              from: 'characters',
              owner: 'opponent',
              filter: { all: [{ state: 'rested' }, { cost: { lte: 4 } }] },
              pick: { upTo: 2 },
            },
          },
        },
      ],
    },
    {
      id: 'double-attack',
      label: '[DON!! x1] This Character gains [Double Attack]',
      kind: 'permanent',
      conditions: [{ donGiven: 1 }],
      apply: [{ grant: { target: { from: 'self', owner: 'you' }, keyword: 'Double Attack' } }],
    },
  ],
  rulings: [
    'reading: "up to 2" rested opponent Characters, each with a cost of 4 or less, read when the effect resolves (a rested Leader is not a Character)',
  ],
};
