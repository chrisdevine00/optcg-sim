import type { CardScript } from '../../src/dsl.ts';

/** OP06-022. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const OP06_022: CardScript = {
  cardId: 'OP06-022',
  textHash: '1403a30a6add80',
  verified: {
    source: 'cards/overrides/OP06-022.json (card text in cards/data)',
    date: '2026-12-18',
  },
  keywords: ['Double Attack'],
  abilities: [
    {
      id: 'activate',
      label:
        'If your opponent has 3 or less Life, give up to 2 rested DON!! to 1 of your Characters',
      kind: 'activate',
      when: 'activateMain',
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
                giveDon: {
                  n: 2,
                  state: 'rested',
                  to: {
                    from: 'characters',
                    owner: 'you',
                    pick: {
                      exactly: 1,
                    },
                  },
                },
              },
            },
          ],
        },
      ],
      oncePerTurn: true,
    },
  ],
};
