import type { CardScript } from '../../src/dsl.ts';

/** OP04-022 Eric. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const OP04_022: CardScript = {
  cardId: 'OP04-022',
  textHash: '14ff2b4e85b655',
  verified: {
    source:
      'cards/overrides/OP04-022.json (official card list cross-check, card text in cards/data)',
    date: '2026-12-18',
  },
  abilities: [
    {
      id: 'activate',
      label:
        "You may rest this Character: rest up to 1 of your opponent's Characters with a cost of 1 or less",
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
            rest: {
              from: 'characters',
              owner: 'opponent',
              filter: {
                cost: {
                  lte: 1,
                },
              },
              pick: {
                upTo: 1,
              },
            },
          },
        },
      ],
    },
  ],
};
