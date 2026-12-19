import type { CardScript } from '../../src/dsl.ts';

/** OP05-056 X.Barrels. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const OP05_056: CardScript = {
  cardId: 'OP05-056',
  textHash: '0d0e248db57dde',
  verified: {
    source: 'cards/overrides/OP05-056.json (card text in cards/data)',
    date: '2026-11-24',
  },
  abilities: [
    {
      id: 'on-play',
      label:
        'You may place 1 of your Characters other than this Character at the bottom of your deck: draw 1 card',
      kind: 'auto',
      when: ['onPlay'],
      cost: [
        {
          move: {
            from: 'characters',
            owner: 'you',
            filter: {
              isSelf: false,
            },
            pick: {
              exactly: 1,
            },
          },
          to: {
            zone: 'deck',
            position: 'bottom',
          },
        },
      ],
      effect: [
        {
          do: {
            draw: 1,
          },
        },
      ],
    },
  ],
};
