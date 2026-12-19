import type { CardScript } from '../../src/dsl.ts';

/** OP03-042 Usopp's Pirate Crew. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const OP03_042: CardScript = {
  cardId: 'OP03-042',
  textHash: '193adbbae1422d',
  verified: {
    source:
      'cards/overrides/OP03-042.json (official card list cross-check, card text in cards/data)',
    date: '2026-12-18',
  },
  abilities: [
    {
      id: 'on-play',
      label: 'Add up to 1 blue [Usopp] from your trash to your hand',
      kind: 'auto',
      when: ['onPlay'],
      effect: [
        {
          do: {
            move: {
              what: {
                from: 'trash',
                owner: 'you',
                filter: { all: [{ color: 'Blue' }, { name: 'Usopp' }] },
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
