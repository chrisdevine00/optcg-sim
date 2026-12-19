import type { CardScript } from '../../src/dsl.ts';

/** OP07-095 Iron Body. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const OP07_095: CardScript = {
  cardId: 'OP07-095',
  textHash: '0687d0627dce1d',
  verified: {
    source: 'cards/overrides/OP07-095.json (card text in cards/data)',
    date: '2026-12-18',
  },
  abilities: [
    {
      id: 'counter',
      kind: 'activate',
      when: 'counter',
      label:
        'Up to 1 Leader or Character gains +4000 power during this battle; with 10+ cards in trash, that card gains an additional +2000',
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
                bind: 'boosted',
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
              10,
            ],
          },
          then: [
            {
              do: {
                power: {
                  target: {
                    from: ['leader', 'characters'],
                    owner: 'you',
                    filter: {
                      ref: 'boosted',
                    },
                  },
                  amount: 2000,
                  duration: 'battle',
                },
              },
            },
          ],
        },
      ],
    },
    {
      id: 'trigger',
      kind: 'trigger',
      label: 'Up to 1 of your Leader or Character cards gains +1000 power during this turn',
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
              amount: 1000,
              duration: 'thisTurn',
            },
          },
        },
      ],
    },
  ],
  rulings: [
    'reading (QA-OP07 Q26): "that card" is the card the +4000 went to; with 10 or more cards in the trash (the Event itself counts) it gains +2000 more; with nothing chosen nothing is boosted',
  ],
};
