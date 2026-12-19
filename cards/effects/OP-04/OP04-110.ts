import type { CardScript } from '../../src/dsl.ts';

/** OP04-110 Pound. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const OP04_110: CardScript = {
  cardId: 'OP04-110',
  textHash: '03e0828c5c3f76',
  verified: {
    source: 'cards/overrides/OP04-110.json (Limitless page, cross-checked 2026-12-18)',
    date: '2026-12-18',
  },
  keywords: ['Blocker'],
  abilities: [
    {
      id: 'on-ko',
      kind: 'auto',
      when: ['onKO'],
      label:
        "Add up to 1 of your opponent's Characters with cost 3 or less to the top or bottom of their Life face-up",
      effect: [
        {
          do: {
            move: {
              what: {
                from: 'characters',
                owner: 'opponent',
                filter: {
                  cost: {
                    lte: 3,
                  },
                },
                pick: {
                  upTo: 1,
                },
              },
              to: {
                zone: 'life',
                position: 'topOrBottom',
                faceUp: true,
              },
            },
          },
        },
      ],
    },
  ],
};
