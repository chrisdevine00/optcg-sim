import type { CardScript } from '../../src/dsl.ts';

/** OP02-098 Koby. Scripted from the verified text in cards/data (docs/research/OP-02-scripting-g4.md). */
export const OP02_098: CardScript = {
  cardId: 'OP02-098',
  textHash: '0c98071f6b9ffa',
  verified: {
    source:
      'cards/overrides/OP02-098.json (Limitless OP-02 text page, cross-check; card text in cards/data)',
    date: '2026-12-19',
  },
  abilities: [
    {
      id: 'on-play',
      kind: 'auto',
      when: ['onPlay'],
      label:
        "You may trash 1 card from your hand: K.O. up to 1 of your opponent's Characters with a cost of 3 or less",
      cost: [{ trash: { from: 'hand', owner: 'you', pick: { exactly: 1 } } }],
      effect: [
        {
          do: {
            ko: {
              from: 'characters',
              owner: 'opponent',
              filter: { cost: { lte: 3 } },
              pick: { upTo: 1 },
            },
          },
        },
      ],
    },
  ],
};
