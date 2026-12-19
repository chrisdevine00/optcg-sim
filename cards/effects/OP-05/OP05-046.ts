import type { CardScript } from '../../src/dsl.ts';

/** OP05-046 Dalmatian. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const OP05_046: CardScript = {
  cardId: 'OP05-046',
  textHash: '1bfd5e812fae1f',
  verified: {
    source: 'cards/overrides/OP05-046.json (card text in cards/data)',
    date: '2026-11-24',
  },
  abilities: [
    {
      id: 'on-ko',
      label: 'Draw 1 card and place 1 card from your hand at the bottom of your deck',
      kind: 'auto',
      when: ['onKO'],
      effect: [
        {
          do: {
            draw: 1,
          },
        },
        {
          do: {
            move: {
              what: {
                from: 'hand',
                owner: 'you',
                pick: {
                  exactly: 1,
                },
              },
              to: {
                zone: 'deck',
                position: 'bottom',
              },
            },
          },
        },
      ],
    },
  ],
};
