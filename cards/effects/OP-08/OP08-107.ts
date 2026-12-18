import type { CardScript } from '../../src/dsl.ts';

/** OP08-107 Nitro. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const OP08_107: CardScript = {
  cardId: 'OP08-107',
  textHash: '1b24c2371b74e5',
  verified: {
    source: 'cards/overrides/OP08-107.json (card text in cards/data)',
    date: '2026-12-18',
  },
  abilities: [
    {
      id: 'activate',
      label:
        'You may rest this Character: up to 1 of your [Charlotte Pudding] cards gains +2000 power during this turn',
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
                from: ['leader', 'characters'],
                owner: 'you',
                pick: {
                  upTo: 1,
                },
                filter: {
                  name: 'Charlotte Pudding',
                },
              },
              amount: 2000,
              duration: 'thisTurn',
            },
          },
        },
      ],
    },
  ],
};
