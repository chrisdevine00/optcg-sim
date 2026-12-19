import type { CardScript } from '../../src/dsl.ts';

/** OP01-027 Round Table. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const OP01_027: CardScript = {
  cardId: 'OP01-027',
  textHash: '1a1f757fb531f9',
  verified: {
    source: 'cards/overrides/OP01-027.json (Limitless cross-check, card text in cards/data)',
    date: '2026-12-19',
  },
  abilities: [
    {
      id: 'main',
      label: "[Main] Give up to 1 of your opponent's Characters -10000 power during this turn",
      kind: 'activate',
      when: 'main',
      effect: [
        {
          do: {
            power: {
              target: { from: 'characters', owner: 'opponent', pick: { upTo: 1 } },
              amount: -10000,
              duration: 'thisTurn',
            },
          },
        },
      ],
    },
  ],
};
