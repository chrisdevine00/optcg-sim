import type { CardScript } from '../../src/dsl.ts';

/** OP01-011 Gordon. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const OP01_011: CardScript = {
  cardId: 'OP01-011',
  textHash: '1eaf0051b91f43',
  verified: {
    source: 'cards/overrides/OP01-011.json (Limitless OP-01 text page, card text in cards/data)',
    date: '2026-12-18',
  },
  abilities: [
    {
      id: 'on-play',
      label: 'You may place 1 card from your hand at the bottom of your deck: draw 1 card',
      kind: 'auto',
      when: ['onPlay'],
      cost: [
        {
          move: { from: 'hand', owner: 'you', pick: { exactly: 1 } },
          to: { zone: 'deck', position: 'bottom' },
        },
      ],
      effect: [{ do: { draw: 1 } }],
    },
  ],
  rulings: ['QA-OP01 Q8: with an empty hand the cost cannot be paid'],
};
