import type { CardScript } from '../../src/dsl.ts';

/** P-056 Roronoa Zoro. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const P_056: CardScript = {
  cardId: 'P-056',
  textHash: '11865de7ccf185',
  verified: {
    source: 'cards/overrides/P-056.json (card text in cards/data)',
    date: '2026-12-18',
  },
  abilities: [
    {
      id: 'on-play',
      label:
        "[On Play] (2) You may rest 2 DON!!: return up to 1 Character with a cost of 5 or less to the owner's hand",
      kind: 'auto',
      when: ['onPlay'],
      cost: [{ restDon: 2 }],
      effect: [
        {
          do: {
            move: {
              what: {
                from: 'characters',
                owner: 'any',
                filter: { cost: { lte: 5 } },
                pick: { upTo: 1 },
              },
              to: { zone: 'hand' },
            },
          },
        },
      ],
    },
  ],
  rulings: [
    'reading: a Character of either player (the text names no owner), as OP14-058; Zoro himself is a legal pick; "up to 1" may be left empty after the cost',
  ],
};
