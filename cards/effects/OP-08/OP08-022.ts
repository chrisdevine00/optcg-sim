import type { CardScript } from '../../src/dsl.ts';

/** OP08-022 Inuarashi. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const OP08_022: CardScript = {
  cardId: 'OP08-022',
  textHash: '05f02e0fc7a679',
  verified: {
    source: 'cards/overrides/OP08-022.json (card text in cards/data)',
    date: '2026-12-18',
  },
  abilities: [
    {
      id: 'on-play',
      label:
        'If your Leader has the {Minks} type, up to 2 opponent rested Characters with cost 5 or less skip their next Refresh Phase',
      kind: 'auto',
      when: ['onPlay'],
      effect: [
        {
          if: {
            leader: {
              type: 'Minks',
            },
          },
          then: [
            {
              do: {
                skipRefresh: {
                  from: 'characters',
                  owner: 'opponent',
                  filter: {
                    all: [
                      {
                        state: 'rested',
                      },
                      {
                        cost: {
                          lte: 5,
                        },
                      },
                    ],
                  },
                  pick: {
                    upTo: 2,
                  },
                },
              },
            },
          ],
        },
      ],
    },
  ],
};
