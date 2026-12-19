import type { CardScript } from '../../src/dsl.ts';

/** OP06-020. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const OP06_020: CardScript = {
  cardId: 'OP06-020',
  textHash: '0f1937cb10af13',
  verified: {
    source: 'cards/overrides/OP06-020.json (card text in cards/data)',
    date: '2026-12-18',
  },
  abilities: [
    {
      id: 'activate',
      label:
        'You may rest this Leader: rest up to 1 opponent DON!! or Character with cost 3 or less; then you cannot add Life to your hand by your own effects this turn',
      kind: 'activate',
      when: 'activateMain',
      effect: [
        {
          do: {
            rest: {
              from: ['characters', 'donCostArea'],
              owner: 'opponent',
              filter: {
                cost: {
                  lte: 3,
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
            restrict: {
              target: 'you',
              what: 'cannotAddLifeToHandByOwnEffects',
              duration: 'thisTurn',
            },
          },
        },
      ],
      cost: [
        {
          restSelf: true,
        },
      ],
    },
  ],
};
