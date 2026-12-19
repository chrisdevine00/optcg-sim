import type { CardScript } from '../../src/dsl.ts';

/** OP01-079 Ms. All Sunday. Scripted from the verified text in cards/data (docs/research/OP-01-scripting-g4.md). */
export const OP01_079: CardScript = {
  cardId: 'OP01-079',
  textHash: '16f2ad2fb0f603',
  verified: {
    source: 'cards/overrides/OP01-079.json (Limitless OP-01 text page and card text in cards/data)',
    date: '2026-12-19',
  },
  keywords: ['Blocker'],
  abilities: [
    {
      id: 'on-ko',
      label:
        '[On K.O.] If your Leader has the "Baroque Works" type, add up to 1 Event from your trash to your hand',
      kind: 'auto',
      when: ['onKO'],
      effect: [
        {
          if: {
            leader: {
              type: 'Baroque Works',
            },
          },
          then: [
            {
              do: {
                move: {
                  what: {
                    from: 'trash',
                    owner: 'you',
                    filter: {
                      category: ['Event'],
                    },
                    pick: {
                      upTo: 1,
                    },
                  },
                  to: {
                    zone: 'hand',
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
    'reading: the "if" has no colon: an effect if; the Event comes from your trash, which is public',
  ],
};
