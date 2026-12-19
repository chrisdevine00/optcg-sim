import type { CardScript } from '../../src/dsl.ts';

/** OP01-080 Miss Doublefinger(Zala). Scripted from the verified text in cards/data (docs/research/OP-01-scripting-g4.md). */
export const OP01_080: CardScript = {
  cardId: 'OP01-080',
  textHash: '0d84570eb9410b',
  verified: {
    source: 'cards/overrides/OP01-080.json (Limitless OP-01 text page and card text in cards/data)',
    date: '2026-12-19',
  },
  abilities: [
    {
      id: 'on-ko',
      label: '[On K.O.] Draw 1 card',
      kind: 'auto',
      when: ['onKO'],
      effect: [
        {
          do: {
            draw: 1,
          },
        },
      ],
    },
  ],
  rulings: ['QA-OP01 Q63: mandatory, no "you may"'],
};
