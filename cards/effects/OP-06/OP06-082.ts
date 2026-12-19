import type { CardScript } from '../../src/dsl.ts';

/** OP06-082 Inuppe. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const OP06_082: CardScript = {
  cardId: 'OP06-082',
  textHash: '00c51c7b74535a',
  verified: {
    source:
      'cards/overrides/OP06-082.json (official card list / Limitless page cross-check, card text in cards/data)',
    date: '2026-12-18',
  },
  abilities: [
    {
      id: 'draw-trash',
      label:
        '[On Play]/[On K.O.] If your Leader has the {Thriller Bark Pirates} type, draw 2 cards and trash 2 cards from your hand',
      kind: 'auto',
      when: ['onPlay', 'onKO'],
      effect: [
        {
          if: {
            leader: {
              type: 'Thriller Bark Pirates',
            },
          },
          then: [
            {
              do: {
                draw: 2,
              },
            },
            {
              do: {
                trashFromHand: {
                  from: 'hand',
                  owner: 'you',
                  pick: {
                    exactly: 2,
                  },
                },
              },
            },
          ],
        },
      ],
    },
  ],
  rulings: ['reading: the trash is exactly 2 and may be drawn cards'],
};
