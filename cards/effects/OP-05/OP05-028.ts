import type { CardScript } from '../../src/dsl.ts';

/** OP05-028 Donquixote Doflamingo. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const OP05_028: CardScript = {
  cardId: 'OP05-028',
  textHash: '03aa5052b66696',
  verified: {
    source: 'cards/overrides/OP05-028.json (card text in cards/data)',
    date: '2026-11-24',
  },
  abilities: [
    {
      id: 'main',
      label:
        "You may trash this Character: K.O. up to 1 of your opponent's rested Characters with a cost of 2 or less",
      kind: 'activate',
      when: 'activateMain',
      cost: [
        {
          trashSelf: true,
        },
      ],
      effect: [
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
                      lte: 2,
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
};
