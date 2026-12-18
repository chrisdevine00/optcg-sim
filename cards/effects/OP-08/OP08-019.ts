import type { CardScript } from '../../src/dsl.ts';

/** OP08-019 Munch-Munch Mutation. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const OP08_019: CardScript = {
  cardId: 'OP08-019',
  textHash: '118feeec3d05aa',
  verified: {
    source: 'cards/overrides/OP08-019.json (card text in cards/data)',
    date: '2026-12-18',
  },
  abilities: [
    {
      id: 'main',
      label:
        'Give up to 1 opposing Character -3000 power, then up to 1 of your Characters +3000 power',
      kind: 'activate',
      when: ['main', 'counter'],
      effect: [
        {
          do: {
            power: {
              target: { from: 'characters', owner: 'opponent', pick: { upTo: 1 } },
              amount: -3000,
              duration: 'thisTurn',
            },
          },
        },
        {
          do: {
            power: {
              target: { from: 'characters', owner: 'you', pick: { upTo: 1 } },
              amount: 3000,
              duration: 'thisTurn',
            },
          },
        },
      ],
    },
    {
      id: 'trigger',
      label: 'K.O. up to 1 opposing Character with 5000 power or less',
      kind: 'trigger',
      effect: [
        {
          do: {
            ko: {
              from: 'characters',
              owner: 'opponent',
              filter: { power: { lte: 5000 } },
              pick: { upTo: 1 },
            },
          },
        },
      ],
    },
  ],
  rulings: ['QA-OP08 Q4: the +3000 is given even when the -3000 target was not chosen'],
};
