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
    'reading: each card goes to the end you choose, in any order (as EB03-023); with fewer than 5 cards in the deck, all of them',
  ],
};
