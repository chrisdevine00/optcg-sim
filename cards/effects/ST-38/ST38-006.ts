import type { CardScript } from '../../src/dsl.ts';

/** ST38-006 Miss.Valentine(Mikita). Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const ST38_006: CardScript = {
  cardId: 'ST38-006',
  textHash: '17000f75af7efd',
  verified: {
    source: 'cards/overrides/ST38-006.json (card text in cards/data)',
    date: '2026-12-15',
  },
  abilities: [
    {
      id: 'on-ko',
      label: 'If your Leader\'s type includes "Baroque Works", draw 2 cards',
      kind: 'auto',
      when: ['onKO'],
      effect: [
        {
          if: {
            leader: {
              typeIncludes: 'Baroque Works',
            },
          },
          then: [
            {
              do: {
                draw: 2,
              },
            },
          ],
        },
      ],
    },
  ],
};
