import type { CardScript } from '../../src/dsl.ts';

/** OP02-042 Yamato. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const OP02_042: CardScript = {
  cardId: 'OP02-042',
  textHash: '19d711c313b128',
  verified: {
    source: 'cards/overrides/OP02-042.json (Limitless OP-02 text page, card text in cards/data)',
    date: '2026-12-18',
  },
  rules: [
    {
      alsoNamed: ['Kouzuki Oden'],
    },
  ],
  abilities: [
    {
      id: 'on-play',
      kind: 'auto',
      when: ['onPlay'],
      label: "Rest up to 1 of your opponent's Characters with a cost of 6 or less",
      effect: [
        {
          do: {
            rest: {
              from: 'characters',
              owner: 'opponent',
              filter: {
                cost: {
                  lte: 6,
                },
              },
              pick: {
                upTo: 1,
              },
            },
          },
        },
      ],
    },
  ],
  rulings: ['the card is also named [Kouzuki Oden] for the rules (name filters and deck building)'],
};
