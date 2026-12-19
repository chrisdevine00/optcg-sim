import type { CardScript } from '../../src/dsl.ts';

/** OP04-039. Scripted from the verified text in cards/data (docs/research/OP-04-scripting-g1.md). */
export const OP04_039: CardScript = {
  cardId: 'OP04-039',
  textHash: '0a1ef9f7a0bce2',
  verified: {
    source: 'cards/overrides/OP04-039.json (official OP-04 card list, card text in cards/data)',
    date: '2026-12-19',
  },
  abilities: [
    {
      id: 'no-attack',
      label: 'This Leader cannot attack',
      kind: 'permanent',
      apply: [{ restrict: { target: { from: 'self', owner: 'you' }, what: 'cannotAttack' } }],
    },
    {
      id: 'activate',
      label:
        'Once per turn, rest 1 DON!!: if you have 6 or less cards in hand, look at 2; add up to 1 {Dressrosa} card; trash the rest',
      kind: 'activate',
      when: 'activateMain',
      oncePerTurn: true,
      cost: [{ restDon: 1 }],
      effect: [
        {
          if: { cmp: [{ hand: 'you' }, '<=', 6] },
          then: [
            {
              do: {
                lookAtTop: {
                  n: 2,
                  take: [
                    { pick: { upTo: 1 }, filter: { type: 'Dressrosa' }, reveal: true, to: 'hand' },
                  ],
                  rest: 'trash',
                },
              },
            },
          ],
        },
      ],
    },
  ],
  rulings: [
    'R1: a permanent of the Leader',
    "reading: the hand-size 'If' is after the cost colon (an effect condition): with 7 or more cards the ability is used, the DON!! rested and nothing happens",
  ],
};
