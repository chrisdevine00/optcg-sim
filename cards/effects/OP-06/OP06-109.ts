import type { CardScript } from '../../src/dsl.ts';

/** OP06-109 Denjiro. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const OP06_109: CardScript = {
  cardId: 'OP06-109',
  textHash: '197bc532f4a1bc',
  verified: {
    source: 'cards/overrides/OP06-109.json (card text in cards/data)',
    date: '2026-12-18',
  },
  abilities: [
    {
      id: 'guard',
      label:
        "[DON!! x2] If your opponent has 3 or less Life, this Character cannot be K.O.'d by effects",
      kind: 'permanent',
      conditions: [
        {
          donGiven: 2,
        },
        {
          cmp: [
            {
              life: 'opponent',
            },
            '<=',
            3,
          ],
        },
      ],
      apply: [
        {
          restrict: {
            target: {
              from: 'self',
              owner: 'you',
            },
            what: {
              cannotBeKOd: {
                cause: 'effect',
              },
            },
          },
        },
      ],
    },
    {
      id: 'trigger',
      label: 'If your opponent has 3 or less Life cards, play this card',
      kind: 'trigger',
      effect: [
        {
          if: {
            cmp: [
              {
                life: 'opponent',
              },
              '<=',
              3,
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
          ],
        },
      ],
    },
  ],
};
