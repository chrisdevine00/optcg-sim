import type { CardScript } from '../../src/dsl.ts';

/** OP05-101 Ohm. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const OP05_101: CardScript = {
  cardId: 'OP05-101',
  textHash: '132c5ebab9b365',
  verified: {
    source: 'cards/overrides/OP05-101.json (Limitless page, cross-checked 2026-12-18)',
    date: '2026-12-18',
  },
  abilities: [
    {
      id: 'power',
      label: 'With 2 or less Life, this Character gains +1000 power',
      kind: 'permanent',
      conditions: [
        {
          cmp: [
            {
              life: 'you',
            },
            '<=',
            2,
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
      id: 'on-play',
      label:
        'Look at 5; reveal up to 1 {Holly} and add it to your hand; then play up to 1 {Holly} from your hand',
      kind: 'auto',
      when: ['onPlay'],
      effect: [
        {
          do: {
            lookAtTop: {
              n: 5,
              take: [
                {
                  pick: {
                    upTo: 1,
                  },
                  filter: {
                    name: 'Holly',
                  },
                  reveal: true,
                  to: 'hand',
                },
              ],
              rest: 'bottomAnyOrder',
            },
          },
        },
        {
          do: {
            play: {
              what: {
                from: 'hand',
                owner: 'you',
                filter: {
                  name: 'Holly',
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
};
