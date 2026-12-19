import type { CardScript } from '../../src/dsl.ts';

/** OP03-119 Buzz Cut Mochi. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const OP03_119: CardScript = {
  cardId: 'OP03-119',
  textHash: '134cc4e4f28cc5',
  verified: {
    source:
      'cards/overrides/OP03-119.json (official card list cross-check, card text in cards/data)',
    date: '2026-12-18',
  },
  abilities: [
    {
      id: 'main',
      label:
        "If you have less Life cards than your opponent, K.O. up to 1 of your opponent's Characters with a cost of 4 or less",
      kind: 'activate',
      when: 'main',
      effect: [
        {
          if: {
            cmp: [
              {
                life: 'you',
              },
              '<',
              {
                life: 'opponent',
              },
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
          ],
        },
      ],
    },
    {
      id: 'trigger',
      label: 'Play up to 1 Character card with a cost of 4 or less and a [Trigger] from your hand',
      kind: 'trigger',
      effect: [
        {
          do: {
            play: {
              what: {
                from: 'hand',
                owner: 'you',
                filter: {
                  all: [
                    {
                      category: ['Character'],
                    },
                    {
                      cost: {
                        lte: 4,
                      },
                    },
                    {
                      hasTrigger: true,
                    },
                  ],
                },
                pick: {
                  upTo: 1,
                },
              },
            },
          },
        },
      ],
    },
  ],
  rulings: ['QA-OP03 Q48: the Life counts are read when the [Main] effect resolves'],
};
