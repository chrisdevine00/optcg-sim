import type { CardScript } from '../../src/dsl.ts';

/** OP04-108 Charlotte Moscato. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const OP04_108: CardScript = {
  cardId: 'OP04-108',
  textHash: '009bfe2ffd89e1',
  verified: {
    source: 'cards/overrides/OP04-108.json (Limitless page, cross-checked 2026-12-18)',
    date: '2026-12-18',
  },
  abilities: [
    {
      id: 'banish',
      kind: 'permanent',
      label: '[DON!! x1] This Character gains [Banish]',
      conditions: [
        {
          donGiven: 1,
        },
      ],
      apply: [
        {
          grant: {
            target: {
              from: 'self',
              owner: 'you',
            },
            keyword: 'Banish',
          },
        },
      ],
    },
    {
      id: 'trigger',
      kind: 'trigger',
      label: 'Trash 1 card from your hand: play this card',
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
};
