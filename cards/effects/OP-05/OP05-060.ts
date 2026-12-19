import type { CardScript } from '../../src/dsl.ts';

/** OP05-060 Monkey.D.Luffy. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const OP05_060: CardScript = {
  cardId: 'OP05-060',
  textHash: '068945e2013d41',
  verified: {
    source: 'cards/overrides/OP05-060.json (card text in cards/data)',
    date: '2026-12-18',
  },
  abilities: [
    {
      id: 'activate',
      label:
        'You may add 1 card from the top of your Life cards to your hand: if you have 0 or 3 or more DON!!, add up to 1 DON!! and set it active',
      kind: 'activate',
      when: 'activateMain',
      oncePerTurn: true,
      cost: [{ lifeToHand: { from: 'top', n: 1 } }],
      effect: [
        {
          if: {
            any: [
              { cmp: [{ donOnField: 'you' }, '=', 0] },
              { cmp: [{ donOnField: 'you' }, '>=', 3] },
            ],
          },
          then: [{ do: { addDon: [{ n: 1, state: 'active', upTo: true }] } }],
        },
      ],
    },
  ],
  rulings: [
    'Reading R7: the DON!! condition is read when the effect resolves, after the Life cost; with 1 or 2 DON!! the cost stays paid and nothing is added',
    'Reading R6: "DON!! cards on your field" counts the cost area and given DON!!',
  ],
};
