import type { CardScript } from '../../src/dsl.ts';

/** OP05-069 Trafalgar Law. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const OP05_069: CardScript = {
  cardId: 'OP05-069',
  textHash: '0e50cefad31bff',
  verified: {
    source: 'cards/overrides/OP05-069.json (card text in cards/data)',
    date: '2026-12-18',
  },
  abilities: [
    {
      id: 'when-attacking',
      label:
        'If your opponent has more DON!! than you, look at 5, reveal up to 1 {Heart Pirates} card and add it to your hand; the rest to the bottom',
      kind: 'auto',
      when: ['whenAttacking'],
      effect: [
        {
          if: { cmp: [{ donOnField: 'opponent' }, '>', { donOnField: 'you' }] },
          then: [
            {
              do: {
                lookAtTop: {
                  n: 5,
                  take: [
                    {
                      pick: { upTo: 1 },
                      filter: { type: 'Heart Pirates' },
                      reveal: true,
                      to: 'hand',
                    },
                  ],
                  rest: 'bottomAnyOrder',
                },
              },
            },
          ],
        },
      ],
    },
  ],
  rulings: [
    'Reading R6: "DON!! cards on their field" is the whole count, cost area and given, compared with yours',
  ],
};
