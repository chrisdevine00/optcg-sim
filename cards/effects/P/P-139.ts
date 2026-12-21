import type { CardScript } from '../../src/dsl.ts';

/** P-139 Nami. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const P_139: CardScript = {
  cardId: 'P-139',
  textHash: '18d52fc0969464',
  verified: {
    source: 'cards/overrides/P-139.json (official Japanese card list, read by hand 2026-12-21)',
    date: '2026-12-21',
  },
  abilities: [
    {
      id: 'on-play',
      label: 'Give up to 1 rested DON!! card to your Leader or 1 of your Characters',
      kind: 'auto',
      when: ['onPlay'],
      effect: [
        {
          do: {
            giveDon: {
              n: 1,
              state: 'rested',
              to: { from: ['leader', 'characters'], owner: 'you', pick: { exactly: 1 } },
            },
          },
        },
      ],
    },
    {
      id: 'when-attacking',
      label: '[DON!! x1] [When Attacking] Draw 1 card',
      kind: 'auto',
      when: ['whenAttacking'],
      conditions: [{ donGiven: 1 }],
      effect: [{ do: { draw: 1 } }],
    },
  ],
};
