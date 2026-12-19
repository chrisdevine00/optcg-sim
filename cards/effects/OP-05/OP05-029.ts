import type { CardScript } from '../../src/dsl.ts';

/** OP05-029 Donquixote Doflamingo. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const OP05_029: CardScript = {
  cardId: 'OP05-029',
  textHash: '04ed802bd93666',
  verified: {
    source: 'cards/overrides/OP05-029.json (card text in cards/data)',
    date: '2026-11-24',
  },
  abilities: [
    {
      id: 'opp-attack',
      label:
        "Once per turn, rest 1 DON!!: rest up to 1 of your opponent's Characters with a cost of 6 or less",
      kind: 'auto',
      when: ['onOpponentAttack'],
      oncePerTurn: true,
      cost: [
        {
          restDon: 1,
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
                  lte: 6,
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
