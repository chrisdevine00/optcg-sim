import type { CardScript } from '../../src/dsl.ts';

/** ST08-008 Higuma. Scripted from the verified text in cards/data (docs/research/ST-01-09-scripting-g5.md). */
export const ST08_008: CardScript = {
  cardId: 'ST08-008',
  textHash: '0272cec16060ad',
  verified: {
    source:
      'cards/overrides/ST08-008.json (official card list and Limitless, card text in cards/data)',
    date: '2026-12-19',
  },
  abilities: [
    {
      id: 'on-play',
      label: "Give up to 1 of your opponent\'s Characters -2 cost during this turn",
      kind: 'auto',
      when: ['onPlay'],
      effect: [
        {
          do: {
            cost: {
              target: { from: 'characters', owner: 'opponent', pick: { upTo: 1 } },
              amount: -2,
              duration: 'thisTurn',
            },
          },
        },
      ],
    },
  ],
};
