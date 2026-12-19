import type { CardScript } from '../../src/dsl.ts';

/** OP07-045 Jinbe. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const OP07_045: CardScript = {
  cardId: 'OP07-045',
  textHash: '1433c1994860ad',
  verified: {
    source: 'cards/overrides/OP07-045.json (card text in cards/data)',
    date: '2026-11-24',
  },
  abilities: [
    {
      id: 'on-play',
      label:
        'Play up to 1 {The Seven Warlords of the Sea} Character card with a cost of 4 or less other than [Jinbe] from your hand',
      kind: 'auto',
      when: ['onPlay'],
      effect: [
        {
          do: {
            play: {
              what: {
                from: 'hand',
                owner: 'you',
                filter: {
                  all: [
                    { category: ['Character'] },
                    { type: 'The Seven Warlords of the Sea' },
                    { cost: { lte: 4 } },
                    { not: { name: 'Jinbe' } },
                  ],
                },
                pick: { upTo: 1 },
              },
            },
          },
        },
      ],
    },
  ],
};
