import type { CardScript } from '../../src/dsl.ts';

/** ST09-009 Fugetsu Omusubi. Scripted from the verified text in cards/data (docs/research/ST-01-09-scripting-g6.md). */
export const ST09_009: CardScript = {
  cardId: 'ST09-009',
  textHash: '0242acb8eb1163',
  verified: {
    source:
      'cards/overrides/ST09-009.json (official card list, series 569009, read 2026-12-18; card text in cards/data)',
    date: '2026-12-18',
  },
  abilities: [
    {
      id: 'trigger',
      kind: 'trigger',
      label:
        "K.O. up to 1 of your opponent's Characters with a cost of 1 or less and add this card to your hand",
      effect: [
        {
          do: {
            ko: {
              from: 'characters',
              owner: 'opponent',
              filter: {
                cost: {
                  lte: 1,
                },
              },
              pick: {
                upTo: 1,
              },
            },
          },
        },
        {
          do: {
            move: {
              what: {
                from: 'self',
                owner: 'you',
                pick: {
                  exactly: 1,
                },
              },
              to: {
                zone: 'hand',
              },
            },
          },
        },
      ],
    },
  ],
  rulings: [
    'QA-ST09 Q4: adding this card to the hand is mandatory (not "you may"); as OP12-109 it is not conditioned on the K.O.',
  ],
};
