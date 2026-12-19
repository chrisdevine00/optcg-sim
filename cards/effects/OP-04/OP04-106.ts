import type { CardScript } from '../../src/dsl.ts';

/** OP04-106 Charlotte Bavarois. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const OP04_106: CardScript = {
  cardId: 'OP04-106',
  textHash: '017a3e9359f3c4',
  verified: {
    source: 'cards/overrides/OP04-106.json (Limitless page, cross-checked 2026-12-18)',
    date: '2026-12-18',
  },
  abilities: [
    {
      id: 'power',
      kind: 'permanent',
      label: '[DON!! x1] With less Life than your opponent, this Character gains +1000 power',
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
          power: {
            target: {
              from: 'self',
              owner: 'you',
            },
            amount: 1000,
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
