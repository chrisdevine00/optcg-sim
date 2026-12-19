import type { CardScript } from '../../src/dsl.ts';

/** OP05-105 Satori. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const OP05_105: CardScript = {
  cardId: 'OP05-105',
  textHash: '11e45cc986f51e',
  verified: {
    source: 'cards/overrides/OP05-105.json (Limitless page, cross-checked 2026-12-18)',
    date: '2026-12-18',
  },
  abilities: [
    {
      id: 'trigger',
      label: 'Trash 1 card from your hand: play this card',
      kind: 'trigger',
      cost: [
        {
          trash: {
            from: 'hand',
            owner: 'you',
            pick: {
              exactly: 1,
            },
          },
        },
      ],
      effect: [
        {
          do: {
            play: {
              what: {
                from: 'self',
                owner: 'you',
              },
            },
          },
        },
      ],
    },
  ],
};
