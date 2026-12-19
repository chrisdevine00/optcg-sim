import type { CardScript } from '../../src/dsl.ts';

/** OP06-014. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const OP06_014: CardScript = {
  cardId: 'OP06-014',
  textHash: '0c58edbcd0abe0',
  verified: {
    source: 'cards/overrides/OP06-014.json (card text in cards/data)',
    date: '2026-12-18',
  },
  abilities: [
    {
      id: 'opp-attack',
      label:
        'You may trash any number of {FILM} cards from hand; your Leader or 1 Character gains +1000 power this battle for each',
      kind: 'auto',
      when: ['onOpponentAttack'],
      effect: [
        {
          if: {
            cmp: [
              {
                hand: 'you',
              },
              '>=',
              1,
            ],
          },
          then: [
            {
              do: {
                trashFromHand: {
                  from: 'hand',
                  owner: 'you',
                  filter: {
                    type: 'FILM',
                  },
                  pick: {
                    any: true,
                  },
                  bind: 'trashed',
                },
              },
            },
            {
              if: {
                cmp: [
                  {
                    refCount: 'trashed',
                  },
                  '>=',
                  1,
                ],
              },
              then: [
                {
                  do: {
                    power: {
                      target: {
                        from: ['leader', 'characters'],
                        owner: 'you',
                        pick: {
                          exactly: 1,
                        },
                      },
                      amount: {
                        mul: [
                          {
                            refCount: 'trashed',
                          },
                          1000,
                        ],
                      },
                      duration: 'battle',
                    },
                  },
                },
              ],
            },
          ],
        },
      ],
    },
  ],
  rulings: ['QA-OP06 Q7: the whole bonus goes to one card, not split between Characters'],
};
