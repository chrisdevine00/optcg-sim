import type { CardScript } from '../../src/dsl.ts';

/** OP05-095 Dragon Claw. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const OP05_095: CardScript = {
  cardId: 'OP05-095',
  textHash: '18dd6586a72095',
  verified: {
    source: 'cards/overrides/OP05-095.json (Limitless page, cross-checked 2026-12-18)',
    date: '2026-12-18',
  },
  abilities: [
    {
      id: 'counter',
      label:
        '+4000 power during this battle; if 15 or more cards in trash, K.O. up to 1 opposing Character cost 4 or less',
      kind: 'activate',
      when: 'counter',
      effect: [
        {
          do: {
            power: {
              target: {
                from: ['leader', 'characters'],
                owner: 'you',
                pick: {
                  upTo: 1,
                },
              },
              amount: 4000,
              duration: 'battle',
            },
          },
        },
        {
          if: {
            cmp: [
              {
                trash: 'you',
              },
              '>=',
              15,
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
  ],
};
