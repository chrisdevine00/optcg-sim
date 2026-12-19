import type { CardScript } from '../../src/dsl.ts';

/** P-062 Hody & Hyouzou. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const P_062: CardScript = {
  cardId: 'P-062',
  textHash: '0495a2eb918f76',
  verified: {
    source: 'cards/overrides/P-062.json (card text in cards/data)',
    date: '2026-12-19',
  },
  abilities: [
    {
      id: 'activate',
      label:
        "Rest up to 1 of your opponent's Characters with a cost of 4 or less and this Character gains +1000 power; then add 1 Life card to your hand",
      kind: 'activate',
      when: 'activateMain',
      oncePerTurn: true,
      effect: [
        {
          do: {
            rest: {
              from: 'characters',
              owner: 'opponent',
              filter: {
                cost: {
                  lte: 4,
                },
              },
              pick: {
                upTo: 1,
              },
            },
          },
        },
        {
          do: {
            power: {
              target: {
                from: 'self',
                owner: 'you',
              },
              amount: 1000,
              duration: 'thisTurn',
            },
          },
        },
        {
          do: {
            move: {
              what: {
                from: 'lifeTop',
                owner: 'you',
                pick: {
                  exactly: 1,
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
    'reading (same text as OP06-034): the +1000 does not depend on a Character having been rested; the Life add is the top card, mandatory, and happens whatever the first part did',
  ],
};
