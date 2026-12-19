import type { CardScript } from '../../src/dsl.ts';

/** OP06-016. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const OP06_016: CardScript = {
  cardId: 'OP06-016',
  textHash: '0a8b73aa9a0764',
  verified: {
    source: 'cards/overrides/OP06-016.json (card text in cards/data)',
    date: '2026-12-18',
  },
  abilities: [
    {
      id: 'activate',
      label:
        "You may place this Character at the bottom of the owner's deck: -3000 power to up to 1 opponent Character this turn",
      kind: 'activate',
      when: 'activateMain',
      effect: [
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
              amount: -3000,
              duration: 'thisTurn',
            },
          },
        },
      ],
      cost: [
        {
          move: {
            from: 'self',
            owner: 'you',
            pick: {
              exactly: 1,
            },
          },
          to: {
            zone: 'deck',
            position: 'bottom',
          },
        },
      ],
    },
  ],
};
