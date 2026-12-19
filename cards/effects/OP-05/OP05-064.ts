import type { CardScript } from '../../src/dsl.ts';

/** OP05-064 Killer. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const OP05_064: CardScript = {
  cardId: 'OP05-064',
  textHash: '1d02da2f8287df',
  verified: {
    source: 'cards/overrides/OP05-064.json (card text in cards/data)',
    date: '2026-12-18',
  },
  abilities: [
    {
      id: 'on-play',
      label:
        'Look at 5, reveal up to 1 {Kid Pirates} card other than [Killer] and add it to your hand; the rest to the bottom',
      kind: 'auto',
      when: ['onPlay'],
      effect: [
        {
          do: {
            lookAtTop: {
              n: 5,
              take: [
                {
                  pick: { upTo: 1 },
                  filter: { all: [{ type: 'Kid Pirates' }, { not: { name: 'Killer' } }] },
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
};
