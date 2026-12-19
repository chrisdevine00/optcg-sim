import type { CardScript } from '../../src/dsl.ts';

/** OP01-005 Uta. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const OP01_005: CardScript = {
  cardId: 'OP01-005',
  textHash: '0fcce5b47be12a',
  verified: {
    source: 'cards/overrides/OP01-005.json (Limitless OP-01 text page, card text in cards/data)',
    date: '2026-12-18',
  },
  abilities: [
    {
      id: 'on-play',
      label:
        'Add up to 1 red Character other than [Uta] cost 3 or less from your trash to your hand',
      kind: 'auto',
      when: ['onPlay'],
      effect: [
        {
          do: {
            move: {
              what: {
                from: 'trash',
                owner: 'you',
                filter: {
                  all: [
                    { category: ['Character'] },
                    { color: 'Red' },
                    { cost: { lte: 3 } },
                    { not: { name: 'Uta' } },
                  ],
                },
                pick: { upTo: 1 },
              },
              to: { zone: 'hand' },
            },
          },
        },
      ],
    },
  ],
};
