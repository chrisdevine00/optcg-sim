import type { CardScript } from '../../src/dsl.ts';

/** OP04-025 Giolla. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const OP04_025: CardScript = {
  cardId: 'OP04-025',
  textHash: '1a483ccb143fb0',
  verified: {
    source:
      'cards/overrides/OP04-025.json (official card list cross-check, card text in cards/data)',
    date: '2026-12-18',
  },
  abilities: [
    {
      id: 'opp-attack',
      label: "(2): rest up to 1 of your opponent's Characters with a cost of 4 or less",
      kind: 'auto',
      when: ['onOpponentAttack'],
      cost: [
        {
          restDon: 2,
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
                  lte: 4,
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
