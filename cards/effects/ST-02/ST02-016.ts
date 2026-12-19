import type { CardScript } from '../../src/dsl.ts';

/** ST02-016 Repel. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const ST02_016: CardScript = {
  cardId: 'ST02-016',
  textHash: '0c16cab776c9f3',
  verified: {
    source: 'cards/overrides/ST02-016.json (card text in cards/data)',
    date: '2026-12-18',
  },
  abilities: [
    {
      id: 'counter',
      label:
        'Up to 1 of your Leader or Character cards gains +4000 power during this battle; then set up to 1 of your DON!! as active',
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
          do: {
            setActive: {
              from: 'donCostArea',
              owner: 'you',
              pick: {
                upTo: 1,
              },
            },
          },
        },
      ],
    },
  ],
  rulings: ['QA-ST02 Q36: setting 0 DON!! active is allowed (up to)'],
};
