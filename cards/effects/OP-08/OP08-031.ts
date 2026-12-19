import type { CardScript } from '../../src/dsl.ts';

/** OP08-031 Miyagi. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const OP08_031: CardScript = {
  cardId: 'OP08-031',
  textHash: '0fd435b941102d',
  verified: {
    source: 'cards/overrides/OP08-031.json (card text in cards/data)',
    date: '2026-12-18',
  },
  abilities: [
    {
      id: 'on-play',
      label: 'Set up to 1 of your {Minks} Characters with cost 2 or less as active',
      kind: 'auto',
      when: ['onPlay'],
      effect: [
        {
          do: {
            setActive: {
              from: 'characters',
              owner: 'you',
              filter: {
                all: [
                  {
                    type: 'Minks',
                  },
                  {
                    cost: {
                      lte: 2,
                    },
                  },
                ],
              },
              pick: {
                upTo: 1,
              },
            },
          },
        },
      ],
    },
  ],
};
