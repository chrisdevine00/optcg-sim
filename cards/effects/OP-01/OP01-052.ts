import type { CardScript } from '../../src/dsl.ts';

/** OP01-052 Raizo. Scripted from the verified text in cards/data (docs/research/OP-01-scripting-g3.md). */
export const OP01_052: CardScript = {
  cardId: 'OP01-052',
  textHash: '03618b1e373eed',
  verified: {
    source: 'cards/overrides/OP01-052.json (Limitless cross-check, card text in cards/data)',
    date: '2026-12-19',
  },
  abilities: [
    {
      id: 'when-attacking',
      label: '[When Attacking][Once Per Turn] If you have 2 or more rested Characters, draw 1 card',
      kind: 'auto',
      when: ['whenAttacking'],
      oncePerTurn: true,
      effect: [
        {
          if: {
            cmp: [
              { count: { from: 'characters', owner: 'you', filter: { state: 'rested' } } },
              '>=',
              2,
            ],
          },
          then: [{ do: { draw: 1 } }],
        },
      ],
    },
  ],
  rulings: [
    'QA-OP01 Q37: the attacking Raizo (rested) counts toward the 2',
    'reading: no colon, so an effect condition: the Once Per Turn is spent even with fewer than 2 (OP09-027)',
  ],
};
