import type { CardScript } from '../../src/dsl.ts';

/** OP07-065 Gina. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const OP07_065: CardScript = {
  cardId: 'OP07-065',
  textHash: '0d7e642ba9128b',
  verified: {
    source: 'cards/overrides/OP07-065.json (card text in cards/data)',
    date: '2026-11-24',
  },
  abilities: [
    {
      id: 'on-play',
      label:
        "If your Leader has the {Foxy Pirates} type and your DON!! on the field is equal to or less than your opponent's, add up to 1 DON!! card from your DON!! deck and set it as active",
      kind: 'auto',
      when: ['onPlay'],
      effect: [
        {
          if: {
            all: [
              { leader: { type: 'Foxy Pirates' } },
              { cmp: [{ donOnField: 'you' }, '<=', { donOnField: 'opponent' }] },
            ],
          },
          then: [{ do: { addDon: [{ n: 1, state: 'active', upTo: true }] } }],
        },
      ],
    },
  ],
  rulings: [
    'Reading R13: "DON!! cards on your field" counts the cost area and the DON!! given to cards (donOnField)',
  ],
};
