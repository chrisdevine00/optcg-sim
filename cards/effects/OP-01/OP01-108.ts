import type { CardScript } from '../../src/dsl.ts';

/** OP01-108 Hitokiri Kamazo. Scripted from the verified text in cards/data (docs/research/OP-01-scripting-g5.md). */
export const OP01_108: CardScript = {
  cardId: 'OP01-108',
  textHash: '0db4655b434025',
  verified: {
    source: 'cards/overrides/OP01-108.json (Limitless OP-01 text page, official card list, card text in cards/data)',
    date: '2026-12-19',
  },
  abilities: [
    {
      id: 'on-ko',
      label: "DON!! -1: K.O. up to 1 of your opponent's Characters with a cost of 5 or less",
      kind: 'auto',
      when: ['onKO'],
      cost: [{ donMinus: 1 }],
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
  rulings: [
    'QA-OP01 Q88: the DON!! -1 cost is optional; declined, nothing is K.O.\'d',
  ],
};
