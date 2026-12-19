import type { CardScript } from '../../src/dsl.ts';

/** OP04-038 The Weak Do Not Have the Right to Choose How They Die!!!. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const OP04_038: CardScript = {
  cardId: 'OP04-038',
  textHash: '0f23127c6126f6',
  verified: {
    source:
      'cards/overrides/OP04-038.json (official card list cross-check, card text in cards/data)',
    date: '2026-12-18',
  },
  abilities: [
    {
      id: 'main',
      label:
        "Rest up to 1 of your opponent's Leader or Character cards; then K.O. up to 1 of your opponent's rested Characters with a cost of 6 or less",
      kind: 'activate',
      when: ['main', 'counter'],
      effect: [
        {
          do: {
            rest: {
              from: ['leader', 'characters'],
              owner: 'opponent',
              pick: {
                upTo: 1,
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
                all: [
                  {
                    state: 'rested',
                  },
                  {
                    cost: {
                      lte: 6,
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
    {
      id: 'trigger',
      label: 'Set up to 5 of your DON!! cards as active',
      kind: 'trigger',
      effect: [
        {
          do: {
            setActive: {
              from: 'donCostArea',
              owner: 'you',
              pick: {
                upTo: 5,
              },
            },
          },
        },
      ],
    },
  ],
  rulings: ["QA-OP04 Q29: the Character just rested by the first part may be the one K.O.'d"],
};
