import type { CardScript } from '../../src/dsl.ts';

/** OP07-055 Snake Dance. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const OP07_055: CardScript = {
  cardId: 'OP07-055',
  textHash: '110041043d8a6c',
  verified: {
    source: 'cards/overrides/OP07-055.json (card text in cards/data)',
    date: '2026-12-18',
  },
  abilities: [
    {
      id: 'counter',
      label:
        'Up to 1 of your Leader or Character cards gains +4000 power during this battle; then return up to 1 of your Characters to the hand',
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
            move: {
              what: {
                from: 'characters',
                owner: 'you',
                pick: {
                  upTo: 1,
                },
              },
              to: {
                zone: 'hand',
              },
            },
          },
        },
      ],
    },
    {
      id: 'trigger',
      label:
        "You may return 1 of your Characters to the hand: return up to 1 of your opponent's Characters with a cost of 5 or less to the hand",
      kind: 'trigger',
      cost: [
        {
          move: {
            from: 'characters',
            owner: 'you',
            pick: {
              exactly: 1,
            },
          },
          to: {
            zone: 'hand',
          },
        },
      ],
      effect: [
        {
          do: {
            move: {
              what: {
                from: 'characters',
                owner: 'opponent',
                filter: {
                  cost: {
                    lte: 5,
                  },
                },
                pick: {
                  upTo: 1,
                },
              },
              to: {
                zone: 'hand',
              },
            },
          },
        },
      ],
    },
  ],
  rulings: [
    'reading: the "Then, return" in the [Counter] is not conditional on the +4000 (both picks are "up to 1"); the Character may be the one that was just boosted',
  ],
};
