import type { CardScript } from '../../src/dsl.ts';

/** P-058 Where the Wind Blows. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const P_058: CardScript = {
  cardId: 'P-058',
  textHash: '1e451ee0031686',
  verified: {
    source: 'cards/overrides/P-058.json (card text in cards/data)',
    date: '2026-12-19',
  },
  abilities: [
    {
      id: 'main',
      label:
        'If your Leader is [Uta], set all of your {FILM} type Characters as active at the end of this turn',
      kind: 'activate',
      when: 'main',
      effect: [
        {
          if: {
            leader: {
              name: 'Uta',
            },
          },
          then: [
            {
              delayed: {
                at: 'endOfThisTurn',
              },
              do: [
                {
                  do: {
                    setActive: {
                      from: 'characters',
                      owner: 'you',
                      filter: {
                        type: 'FILM',
                      },
                    },
                  },
                },
              ],
            },
          ],
        },
      ],
    },
    {
      id: 'trigger',
      label: 'Set all of your {FILM} type Characters as active',
      kind: 'trigger',
      effect: [
        {
          do: {
            setActive: {
              from: 'characters',
              owner: 'you',
              filter: {
                type: 'FILM',
              },
            },
          },
        },
      ],
    },
  ],
  rulings: [
    'QA-PROMO Q28: a {FILM} Character played and rested later in the turn is set active too (the selector is read at the end of the turn)',
    'reading: the Leader condition is read when the Event resolves, not at the end of the turn; the [Trigger] has no Leader condition',
  ],
};
