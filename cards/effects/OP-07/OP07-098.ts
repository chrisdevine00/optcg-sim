import type { CardScript } from '../../src/dsl.ts';

/** OP07-098 Atlas. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const OP07_098: CardScript = {
  cardId: 'OP07-098',
  textHash: '009c9b42eb3f66',
  verified: {
    source: 'cards/overrides/OP07-098.json (card text in cards/data)',
    date: '2026-12-18',
  },
  abilities: [
    {
      id: 'guard',
      kind: 'permanent',
      label:
        "If you have less Life cards than your opponent, this Character cannot be K.O.'d in battle",
      conditions: [
        {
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
                cause: 'battle',
              },
            },
          },
        },
      ],
    },
    {
      id: 'trigger',
      kind: 'trigger',
      label: 'If your Leader is [Vegapunk], play this card',
      effect: [
        {
          if: {
            leader: {
              name: 'Vegapunk',
            },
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
