import type { CardScript } from '../../src/dsl.ts';

/** OP07-016 Galaxy Wink. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const OP07_016: CardScript = {
  cardId: 'OP07-016',
  textHash: '0e81f4a83e6f59',
  verified: {
    source: 'cards/overrides/OP07-016.json (card text in cards/data)',
    date: '2026-12-18',
  },
  abilities: [
    {
      id: 'main',
      label:
        "Up to 1 of your [Revolutionary Army] type Characters gains +2000 power; then give up to 1 of your opponent's Characters -1000 power",
      kind: 'activate',
      when: 'main',
      effect: [
        {
          do: {
            power: {
              target: {
                from: 'characters',
                owner: 'you',
                filter: {
                  type: 'Revolutionary Army',
                },
                pick: {
                  upTo: 1,
                },
              },
              amount: 2000,
              duration: 'thisTurn',
            },
          },
        },
        {
          do: {
            power: {
              target: {
                from: 'characters',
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
      label: "Activate this card's [Main] effect",
      kind: 'trigger',
      effect: [
        {
          do: {
            activate: {
              ability: 'main',
              of: 'self',
            },
          },
        },
      ],
    },
  ],
};
