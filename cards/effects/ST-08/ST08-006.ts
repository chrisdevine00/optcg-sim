import type { CardScript } from '../../src/dsl.ts';

/** ST08-006 Shirahoshi. Scripted from the verified text in cards/data (docs/research/ST-01-09-scripting-g5.md). */
export const ST08_006: CardScript = {
  cardId: 'ST08-006',
  textHash: '18a9972fcb56f4',
  verified: {
    source:
      'cards/overrides/ST08-006.json (official card list and Limitless, card text in cards/data)',
    date: '2026-12-19',
  },
  keywords: ['Blocker'],
  abilities: [
    {
      id: 'on-play',
      label: "Give up to 1 of your opponent\'s Characters -4 cost during this turn",
      kind: 'auto',
      when: ['onPlay'],
      effect: [
        {
          do: {
            cost: {
              target: { from: 'characters', owner: 'opponent', pick: { upTo: 1 } },
              amount: -4,
              duration: 'thisTurn',
            },
          },
        },
      ],
    },
  ],
};
