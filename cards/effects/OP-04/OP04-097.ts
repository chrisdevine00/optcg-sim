import type { CardScript } from '../../src/dsl.ts';

/** OP04-097 Otama. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const OP04_097: CardScript = {
  cardId: 'OP04-097',
  textHash: '15ad0787058390',
  verified: {
    source: 'cards/overrides/OP04-097.json (Limitless page, cross-checked 2026-12-18)',
    date: '2026-12-18',
  },
  abilities: [
    {
      id: 'on-play',
      kind: 'auto',
      when: ['onPlay'],
      label:
        "Add up to 1 of the opponent's {Animal} or {SMILE} Characters with cost 3 or less to the top of their Life face-up",
      effect: [
        {
          do: {
            move: {
              what: {
                from: 'characters',
                owner: 'opponent',
                filter: {
                  all: [
                    {
                      any: [
                        {
                          type: 'Animal',
                        },
                        {
                          type: 'SMILE',
                        },
                      ],
                    },
                    {
                      cost: {
                        lte: 3,
                      },
                    },
                  ],
                },
                pick: {
                  upTo: 1,
                },
              },
              to: {
                zone: 'life',
                position: 'top',
                faceUp: true,
              },
            },
          },
        },
      ],
    },
  ],
};
