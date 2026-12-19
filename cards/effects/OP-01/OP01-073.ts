import type { CardScript } from '../../src/dsl.ts';

/** OP01-073 Donquixote Doflamingo. Scripted from the verified text in cards/data (docs/research/OP-01-scripting-g3.md). */
export const OP01_073: CardScript = {
  cardId: 'OP01-073',
  textHash: '02fe0756a8787c',
  verified: {
    source: 'cards/overrides/OP01-073.json (Limitless cross-check, card text in cards/data)',
    date: '2026-12-19',
  },
  keywords: ['Blocker'],
  abilities: [
    {
      id: 'on-play',
      label:
        '[On Play] Look at 5 cards from the top of your deck and place them at the top or bottom of the deck in any order',
      kind: 'auto',
      when: ['onPlay'],
      effect: [{ do: { lookAtTop: { n: 5, take: [], rest: 'topOrBottomAnyOrder' } } }],
    },
  ],
  rulings: [
    'QA-OP01 Q58: all 5 go to the top or all to the bottom, never split',
    'QA-OP01 Q59: with 4 or fewer cards in the deck you look at all of them',
  ],
};
