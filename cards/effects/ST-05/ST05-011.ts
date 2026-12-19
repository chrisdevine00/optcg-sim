import type { CardScript } from '../../src/dsl.ts';

/** ST05-011 Douglas Bullet. Scripted from the verified text in cards/data (docs/research/ST-01-09-scripting-g3.md). */
export const ST05_011: CardScript = {
  cardId: 'ST05-011',
  textHash: '0f015c82b600dc',
  verified: {
    source:
      'cards/overrides/ST05-011.json (official card list cross-check, card text in cards/data)',
    date: '2026-12-19',
  },
  abilities: [
    {
      id: 'activate',
      label:
        "DON!! -4: rest up to 2 of your opponent's Characters with a cost of 6 or less; then this Character gains [Double Attack] during this turn",
      kind: 'activate',
      when: 'activateMain',
      oncePerTurn: true,
      cost: [{ donMinus: 4 }],
      effect: [
        {
          do: {
            rest: {
              from: 'characters',
              owner: 'opponent',
              filter: { cost: { lte: 6 } },
              pick: { upTo: 2 },
            },
          },
        },
        {
          do: {
            grant: {
              target: { from: 'self', owner: 'you' },
              keyword: 'Double Attack',
              duration: 'thisTurn',
            },
          },
        },
      ],
    },
  ],
};
