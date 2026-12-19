import type { CardScript } from '../../src/dsl.ts';

/** OP08-017 I'd Never Shoot You!!!!. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const OP08_017: CardScript = {
  cardId: 'OP08-017',
  textHash: '1f60a83fc2f553',
  verified: {
    source: 'cards/overrides/OP08-017.json (card text in cards/data)',
    date: '2026-12-18',
  },
  abilities: [
    {
      id: 'counter',
      label:
        'Up to 1 of your Leader or Character gains +4000 power during this battle; then give up to 1 opponent Leader or Character -1000 power this turn',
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
            power: {
              target: {
                from: ['leader', 'characters'],
                owner: 'opponent',
                pick: {
                  upTo: 1,
                },
              },
              amount: -1000,
              duration: 'thisTurn',
            },
          },
        },
      ],
    },
    {
      id: 'trigger',
      label: 'Up to 1 of your Leader or Character gains +1000 power this turn',
      kind: 'trigger',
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
};
