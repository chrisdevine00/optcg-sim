import type { CardScript } from '../../src/dsl.ts';

/** ST02-015 Scalpel. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const ST02_015: CardScript = {
  cardId: 'ST02-015',
  textHash: '02702574215da6',
  verified: {
    source: 'cards/overrides/ST02-015.json (card text in cards/data)',
    date: '2026-12-18',
  },
  abilities: [
    {
      id: 'counter',
      label:
        'Up to 1 of your Leader or Character cards gains +2000 power during this battle; then set up to 1 of your DON!! as active',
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
              amount: 2000,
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
    {
      id: 'trigger',
      label: 'Set up to 2 of your DON!! cards as active',
      kind: 'trigger',
      effect: [
        {
          do: {
            setActive: {
              from: 'donCostArea',
              owner: 'you',
              pick: {
                upTo: 2,
              },
            },
          },
        },
      ],
    },
  ],
  rulings: [
    'QA-ST02 Q34: setting 0 DON!! active is allowed (up to)',
    'QA-ST02 Q35: the [Trigger] works with fewer than 2 rested DON!! (sets 0 or 1)',
  ],
};
