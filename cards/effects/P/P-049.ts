import type { CardScript } from '../../src/dsl.ts';

/** P-049 Usopp. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const P_049: CardScript = {
  cardId: 'P-049',
  textHash: '17eec0f71ca3ed',
  verified: {
    source: 'cards/overrides/P-049.json (card text in cards/data)',
    date: '2026-12-18',
  },
  abilities: [
    {
      id: 'on-play',
      label:
        'Look at 5 cards from the top of your deck and place them at the top or bottom in any order',
      kind: 'auto',
      when: ['onPlay'],
      effect: [{ do: { lookAtTop: { n: 5, take: [], rest: 'topOrBottomAnyOrder' } } }],
    },
  ],
  rulings: [
    'ruling (QA-OP01 OP01-077, QA-OP17 Q23): all 5 cards go to the top or all to the bottom, in an order chosen, never split; with fewer than 5 cards, all of them',
  ],
};
