import type { CardScript } from '../../src/dsl.ts';

/** OP06-002. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const OP06_002: CardScript = {
  cardId: 'OP06-002',
  textHash: '0690e226675198',
  verified: {
    source: 'cards/overrides/OP06-002.json (card text in cards/data)',
    date: '2026-12-18',
  },
  abilities: [
    {
      id: 'banish',
      label: 'With 7000 power or more, gains [Banish]',
      kind: 'permanent',
      apply: [
        {
          grant: {
            target: {
              from: 'self',
              owner: 'you',
            },
            keyword: 'Banish',
          },
        },
      ],
      conditions: [
        {
          self: {
            power: {
              gte: 7000,
            },
          },
        },
      ],
    },
  ],
  rulings: [
    'QA-OP06 Q1: Banish is lost when the power drops below 7000 in battle (the condition is read live)',
  ],
};
