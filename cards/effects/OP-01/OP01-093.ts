import type { CardScript } from '../../src/dsl.ts';

/** OP01-093 Ulti. Scripted from the verified text in cards/data (docs/research/OP-01-scripting-g4.md). */
export const OP01_093: CardScript = {
  cardId: 'OP01-093',
  textHash: '0ea6431dab4503',
  verified: {
    source: 'cards/overrides/OP01-093.json (Limitless OP-01 text page and card text in cards/data)',
    date: '2026-12-19',
  },
  abilities: [
    {
      id: 'on-play',
      label: '[On Play] (1): Add up to 1 DON!! card from your DON!! deck and rest it',
      kind: 'auto',
      when: ['onPlay'],
      cost: [
        {
          restDon: 1,
        },
      ],
      effect: [
        {
          do: {
            addDon: [
              {
                n: 1,
                state: 'rested',
                upTo: true,
              },
            ],
          },
        },
      ],
    },
  ],
  rulings: [
    'QA-OP01 Q75: playable (and the cost payable) with an empty DON!! deck; Q76: the effect is optional and just does nothing with no DON!! in the deck',
    'reading: the cost is optional (parenthetical "You may rest")',
  ],
};
