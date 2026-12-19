import type { CardScript } from '../../src/dsl.ts';

/** OP04-103 Kouzuki Hiyori. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const OP04_103: CardScript = {
  cardId: 'OP04-103',
  textHash: '1279a154ba6e23',
  verified: {
    source: 'cards/overrides/OP04-103.json (Limitless page, cross-checked 2026-12-18)',
    date: '2026-12-18',
  },
  abilities: [
    {
      id: 'on-play',
      kind: 'auto',
      when: ['onPlay'],
      label:
        'Up to 1 of your {Land of Wano} Leader or Character gains +1000 power during this turn',
      effect: [
        {
          do: {
            power: {
              target: {
                from: ['leader', 'characters'],
                owner: 'you',
                filter: {
                  type: 'Land of Wano',
                },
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
    {
      id: 'trigger',
      kind: 'trigger',
      label: 'Play this card',
      effect: [
        {
          do: {
            play: {
              what: {
                from: 'self',
                owner: 'you',
              },
            },
          },
        },
      ],
    },
  ],
};
