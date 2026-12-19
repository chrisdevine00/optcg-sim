import type { CardScript } from '../../src/dsl.ts';

/** OP03-011 Blamenco. Scripted from the verified text in cards/data (docs/research/OP-03-scripting-g1.md). */
export const OP03_011: CardScript = {
  cardId: 'OP03-011',
  textHash: '058db6a745dad1',
  verified: {
    source:
      'cards/overrides/OP03-011.json (official OP-03 card list cross-check, card text in cards/data)',
    date: '2026-12-19',
  },
  abilities: [
    {
      id: 'when-attacking',
      label: "[DON!! x1] Give up to 1 of your opponent's Characters -2000 power this turn",
      kind: 'auto',
      when: ['whenAttacking'],
      conditions: [{ donGiven: 1 }],
      effect: [
        {
          do: {
            power: {
              target: { from: 'characters', owner: 'opponent', pick: { upTo: 1 } },
              amount: -2000,
              duration: 'thisTurn',
            },
          },
        },
      ],
    },
  ],
};
