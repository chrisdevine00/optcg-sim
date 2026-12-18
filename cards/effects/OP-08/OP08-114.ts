import type { CardScript } from '../../src/dsl.ts';

/** OP08-114 S-Hawk. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const OP08_114: CardScript = {
  cardId: 'OP08-114',
  textHash: '1c02d6a453bb52',
  verified: {
    source: 'cards/overrides/OP08-114.json (card text in cards/data)',
    date: '2026-12-18',
  },
  abilities: [
    {
      id: 'guard',
      label:
        "[DON!! x1] If you have less Life cards than your opponent, this Character cannot be K.O.'d in battle by <Slash> attribute cards and gains +2000 power",
      kind: 'permanent',
      conditions: [
        {
          donGiven: 1,
        },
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
                by: {
                  attribute: 'Slash',
                },
              },
            },
          },
        },
        {
          power: {
            target: {
              from: 'self',
              owner: 'you',
            },
            amount: 2000,
          },
        },
      ],
    },
    {
      id: 'trigger',
      label:
        'You may trash 1 card from your hand: if you have 2 or less Life cards, play this card',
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
          ],
        },
      ],
    },
  ],
};
