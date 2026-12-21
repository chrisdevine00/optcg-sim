import type { CardScript } from '../../src/dsl.ts';

/** P-085 Jewelry Bonney. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const P_085: CardScript = {
  cardId: 'P-085',
  textHash: '11c6f7523762ae',
  verified: { source: 'cards/overrides/P-085.json (card text in cards/data)', date: '2026-12-21' },
  abilities: [
    {
      id: 'on-play',
      label:
        "[On Play] If your Leader has the {Supernovas} type and your Life is at most your opponent's, add up to 1 of your opponent's Characters with a cost of 4 or less to the top or bottom of the owner's Life cards face-up",
      kind: 'auto',
      when: ['onPlay'],
      effect: [
        {
          if: {
            all: [
              { leader: { type: 'Supernovas' } },
              { cmp: [{ life: 'you' }, '<=', { life: 'opponent' }] },
            ],
          },
          then: [
            {
              do: {
                move: {
                  what: {
                    from: 'characters',
                    owner: 'opponent',
                    filter: { cost: { lte: 4 } },
                    pick: { upTo: 1 },
                  },
                  to: { zone: 'life', position: 'topOrBottom', faceUp: true },
                },
              },
            },
          ],
        },
      ],
    },
  ],
  rulings: [
    'reading: as OP11-116 [Trigger]; equal Life counts (ST29-003: "equal to or less than" is <=)',
  ],
};
