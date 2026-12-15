import type { CardScript } from '../../src/dsl.ts';

/** P-116 Nico Robin. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const P_116: CardScript = {
  cardId: 'P-116',
  textHash: '089f0a24e71eaf',
  verified: {
    source: 'cards/overrides/P-116.json (card text in cards/data)',
    date: '2026-12-15',
  },
  keywords: ['Blocker'],
  abilities: [
    {
      id: 'on-ko',
      label:
        'If you have 7 or more cards in your trash, draw 1 card and trash 1 card from your hand',
      kind: 'auto',
      when: ['onKO'],
      effect: [
        {
          if: {
            cmp: [
              {
                trash: 'you',
              },
              '>=',
              7,
            ],
          },
          then: [
            {
              do: {
                draw: 1,
              },
            },
            {
              do: {
                trashFromHand: {
                  from: 'hand',
                  owner: 'you',
                  pick: {
                    exactly: 1,
                  },
                },
              },
            },
          ],
        },
      ],
    },
  ],
  rulings: [
    "reading: the K.O.'d Nico Robin is in the trash when the effect resolves, so it counts itself",
  ],
};
