import type { CardScript } from '../../src/dsl.ts';

/** OP08-113 S-Bear. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const OP08_113: CardScript = {
  cardId: 'OP08-113',
  textHash: '10e300ebf9af04',
  verified: {
    source: 'cards/overrides/OP08-113.json (card text in cards/data)',
    date: '2026-12-18',
  },
  abilities: [
    {
      id: 'trigger',
      label:
        "You may trash 1 card from your hand: if you have 2 or less Life cards, play this card and K.O. up to 1 of your opponent's Characters with a cost of 3 or less",
      kind: 'trigger',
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
                play: {
                  what: {
                    from: 'self',
                    owner: 'you',
                  },
                },
              },
            },
            {
              do: {
                ko: {
                  from: 'characters',
                  owner: 'opponent',
                  filter: {
                    cost: {
                      lte: 3,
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
    },
  ],
};
