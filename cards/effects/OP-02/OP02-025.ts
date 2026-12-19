import type { CardScript } from '../../src/dsl.ts';

/** OP02-025 Kin'emon. Scripted from the verified text in cards/data (OP-02 group 1). */
export const OP02_025: CardScript = {
  cardId: 'OP02-025',
  textHash: '1b0a3bd73f0f9e',
  verified: {
    source: 'cards/overrides/OP02-025.json (Limitless cross-check, card text in cards/data)',
    date: '2026-12-18',
  },
  abilities: [
    {
      id: 'main',
      label:
        'If you have 1 or less Characters, the next {Land of Wano} Character with a cost of 3 or more you play from your hand this turn costs 1 less',
      kind: 'activate',
      when: 'activateMain',
      oncePerTurn: true,
      effect: [
        {
          if: { cmp: [{ count: { from: 'characters', owner: 'you' } }, '<=', 1] },
          then: [
            {
              do: {
                playCost: {
                  next: {
                    all: [
                      { category: ['Character'] },
                      { type: 'Land of Wano' },
                      { cost: { gte: 3 } },
                    ],
                  },
                  from: 'hand',
                  amount: -1,
                  window: 'thisTurn',
                  uses: 1,
                },
              },
            },
          ],
        },
      ],
    },
  ],
  rulings: [
    'QA-OP02 Q18 to Q22: the Character count is read at activation only; only a play from hand that pays the cost uses the discount (an effect play such as Trafalgar Law neither uses nor spends it)',
    'reading (R3): the cost is the printed cost of the card in hand',
  ],
};
