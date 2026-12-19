import type { CardScript } from '../../src/dsl.ts';

/** OP04-109 Tonoyasu. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const OP04_109: CardScript = {
  cardId: 'OP04-109',
  textHash: '164ef8e94d478b',
  verified: {
    source: 'cards/overrides/OP04-109.json (Limitless page, cross-checked 2026-12-18)',
    date: '2026-12-18',
  },
  abilities: [
    {
      id: 'boost',
      kind: 'activate',
      when: 'activateMain',
      label:
        'Trash this Character: up to 1 of your {Land of Wano} Leader or Character gains +3000 power during this turn',
      cost: [
        {
          trashSelf: true,
        },
      ],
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
              amount: 3000,
              duration: 'thisTurn',
            },
          },
        },
      ],
    },
  ],
};
