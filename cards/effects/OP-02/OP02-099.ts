import type { CardScript } from '../../src/dsl.ts';

/** OP02-099 Sakazuki. Scripted from the verified text in cards/data (docs/research/OP-02-scripting-g4.md). */
export const OP02_099: CardScript = {
  cardId: 'OP02-099',
  textHash: '06aef6beca1492',
  verified: {
    source:
      'cards/overrides/OP02-099.json (Limitless OP-02 text page, cross-check; card text in cards/data)',
    date: '2026-12-19',
  },
  abilities: [
    {
      id: 'on-play',
      kind: 'auto',
      when: ['onPlay'],
      label:
        "You may trash 1 card from your hand: K.O. up to 1 of your opponent's Characters with a cost of 5 or less",
      cost: [{ trash: { from: 'hand', owner: 'you', pick: { exactly: 1 } } }],
      effect: [
        {
          do: {
            ko: {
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
