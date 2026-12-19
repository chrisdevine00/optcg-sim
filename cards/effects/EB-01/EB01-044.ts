import type { CardScript } from '../../src/dsl.ts';

/** EB01-044 Funkfreed. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const EB01_044: CardScript = {
  cardId: 'EB01-044',
  textHash: '189bfcdc292e93',
  verified: {
    source: 'cards/overrides/EB01-044.json (card text in cards/data)',
    date: '2026-12-18',
  },
  abilities: [
    {
      id: 'activate',
      label:
        'Rest this Character: up to 1 of your [Spandam] Characters gains +3000 power during this turn',
      kind: 'activate',
      when: 'activateMain',
      cost: [
        {
          restSelf: true,
        },
      ],
      effect: [
        {
          do: {
            power: {
              target: {
                from: 'characters',
                owner: 'you',
                filter: {
                  name: 'Spandam',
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
