import type { CardScript } from '../../src/dsl.ts';

/** OP07-118 Sabo. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const OP07_118: CardScript = {
  cardId: 'OP07-118',
  textHash: '06fc56e4ec6b29',
  verified: {
    source: 'cards/overrides/OP07-118.json (card text in cards/data)',
    date: '2026-12-18',
  },
  abilities: [
    {
      id: 'on-play',
      kind: 'auto',
      when: ['onPlay'],
      label:
        "Trash 1 card from your hand: K.O. up to 1 of the opponent's Characters with cost 5 or less and up to 1 with cost 3 or less",
      cost: [
        {
          trash: {
            from: 'hand',
            owner: 'you',
            pick: {
              exactly: 1,
            },
          },
        },
      ],
      effect: [
        {
          do: {
            ko: {
              from: 'characters',
              owner: 'opponent',
              filter: {
                cost: {
                  lte: 5,
                },
              },
              pick: {
                upTo: 1,
              },
              bind: 'first',
            },
          },
        },
        {
          do: {
            ko: {
              from: 'characters',
              owner: 'opponent',
              filter: {
                all: [
                  {
                    cost: {
                      lte: 3,
                    },
                  },
                  {
                    not: {
                      ref: 'first',
                    },
                  },
                ],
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
  rulings: [
    'reading (R16): two different Characters, chosen one after the other (the second excludes the first); a lone Character with cost 3 or less fills only one of the two slots',
  ],
};
