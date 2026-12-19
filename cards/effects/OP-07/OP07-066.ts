import type { CardScript } from '../../src/dsl.ts';

/** OP07-066 Tony Tony.Chopper. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const OP07_066: CardScript = {
  cardId: 'OP07-066',
  textHash: '1882f1a8effc99',
  verified: {
    source: 'cards/overrides/OP07-066.json (card text in cards/data)',
    date: '2026-11-24',
  },
  keywords: ['Blocker'],
  abilities: [
    {
      id: 'on-play',
      label:
        "If your DON!! on the field is equal to or less than your opponent's, add up to 1 DON!! card from your DON!! deck and rest it",
      kind: 'auto',
      when: ['onPlay'],
      effect: [
        {
          if: { cmp: [{ donOnField: 'you' }, '<=', { donOnField: 'opponent' }] },
          then: [{ do: { addDon: [{ n: 1, state: 'rested', upTo: true }] } }],
        },
      ],
    },
  ],
  rulings: [
    'Reading R13: "DON!! cards on your field" counts the cost area and the DON!! given to cards (donOnField)',
  ],
};
