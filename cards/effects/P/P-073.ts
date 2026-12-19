import type { CardScript } from '../../src/dsl.ts';

/** P-073 Sabo. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const P_073: CardScript = {
  cardId: 'P-073',
  textHash: '163622b0070d4e',
  verified: {
    source: 'cards/overrides/P-073.json (card text in cards/data)',
    date: '2026-12-19',
  },
  abilities: [
    {
      id: 'activate',
      label:
        'You may add 1 card from the top or bottom of your Life cards to your hand: this Character gains +1000 power this turn',
      kind: 'activate',
      when: 'activateMain',
      oncePerTurn: true,
      cost: [
        {
          lifeToHand: {
            from: 'topOrBottom',
            n: 1,
          },
        },
      ],
      effect: [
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
      ],
    },
  ],
  rulings: [
    'reading: payable with 1 or more Life cards; [Once Per Turn] is spent at activation (QA-ST13 Q4: with ST13-003 and a face-up card the card goes to the deck bottom and the cost is not paid)',
  ],
};
