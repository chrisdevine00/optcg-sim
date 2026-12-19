import type { CardScript } from '../../src/dsl.ts';

/** OP06-004. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const OP06_004: CardScript = {
  cardId: 'OP06-004',
  textHash: '1b352eebd16b12',
  verified: {
    source: 'cards/overrides/OP06-004.json (card text in cards/data)',
    date: '2026-12-18',
  },
  abilities: [
    {
      id: 'on-play',
      label: 'Play up to 1 [Lily Carnation] from your hand',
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
                  name: 'Lily Carnation',
                },
                pick: {
                  upTo: 1,
                },
              },
            },
          },
        },
      ],
    },
  ],
};
