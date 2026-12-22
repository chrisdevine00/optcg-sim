import type { CardScript } from '../../src/dsl.ts';

/** OP02-045 Three Sword Style Oni Giri. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const OP02_045: CardScript = {
  cardId: 'OP02-045',
  textHash: '1397401af1d12e',
  verified: {
    source: 'cards/overrides/OP02-045.json (Limitless OP-02 text page, card text in cards/data)',
    date: '2026-12-18',
  },
  abilities: [
    {
      id: 'counter',
      kind: 'activate',
      when: 'counter',
      label:
        'Up to 1 of your Leader or Character cards gains +6000 power during this battle; then play up to 1 Character with a cost of 3 or less and no base effect from your hand',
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
              amount: 6000,
              duration: 'battle',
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
                  all: [
                    {
                      category: ['Character'],
                    },
                    {
                      cost: {
                        lte: 3,
                      },
                    },
                    {
                      hasBaseEffect: false,
                    },
                  ],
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
    {
      id: 'trigger',
      kind: 'trigger',
      label: "Rest up to 1 of your opponent's Leader or Character cards with a cost of 5 or less",
      effect: [
        {
          do: {
            rest: {
              from: ['leader', 'characters'],
              owner: 'opponent',
              filter: {
                any: [{ category: ['Leader'] }, { cost: { lte: 5 } }],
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
  rulings: [
    'M6b-Q48 (R9): the opposing Leader is eligible for the [Trigger]; "Then" is its own sentence, so the play happens even when no card was chosen for the power; a Character with only keywords has a base effect (owner, OP-02.6, 2026-12-21)',
  ],
};
