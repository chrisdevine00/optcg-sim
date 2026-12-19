import type { CardScript } from '../../src/dsl.ts';

/** OP07-109 Monkey.D.Luffy. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const OP07_109: CardScript = {
  cardId: 'OP07-109',
  textHash: '165f292f3f75c9',
  verified: {
    source: 'cards/overrides/OP07-109.json (card text in cards/data)',
    date: '2026-12-18',
  },
  abilities: [
    {
      id: 'activate',
      kind: 'activate',
      when: 'activateMain',
      cost: [
        {
          trashSelf: true,
        },
      ],
      label:
        "You may trash this Character: if you have 2 or less Life cards, K.O. up to 1 of the opponent's Characters with cost 4 or less, then draw 1 card",
      effect: [
        {
          if: {
            cmp: [
              {
                life: 'you',
              },
              '<=',
              2,
            ],
          },
          then: [
            {
              do: {
                ko: {
                  from: 'characters',
                  owner: 'opponent',
                  filter: {
                    cost: {
                      lte: 4,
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
                draw: 1,
              },
            },
          ],
        },
      ],
    },
    {
      id: 'trigger',
      kind: 'trigger',
      label: "K.O. up to 1 of the opponent's Characters with cost 4 or less",
      effect: [
        {
          do: {
            ko: {
              from: 'characters',
              owner: 'opponent',
              filter: {
                cost: {
                  lte: 4,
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
  rulings: [
    'reading (R10; as OP08-079, QA-OP08 Q19): the draw is inside the Life condition, so with 3 or more Life cards the Character is trashed (cost paid) and nothing happens',
  ],
};
