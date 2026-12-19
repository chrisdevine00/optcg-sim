import type { CardScript } from '../../src/dsl.ts';

/** OP06-052 Tokikake. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const OP06_052: CardScript = {
  cardId: 'OP06-052',
  textHash: '1c7ff735b8cd0a',
  verified: {
    source: 'cards/overrides/OP06-052.json (Limitless page, cross-checked)',
    date: '2026-12-18',
  },
  abilities: [
    {
      id: 'safe',
      label:
        "With 1 DON!! given and 4 or less cards in hand, this Character cannot be K.O.'d in battle",
      kind: 'permanent',
      conditions: [{ donGiven: 1 }, { cmp: [{ hand: 'you' }, '<=', 4] }],
      apply: [
        {
          restrict: {
            target: { from: 'self', owner: 'you' },
            what: { cannotBeKOd: { cause: 'battle' } },
          },
        },
      ],
    },
  ],
};
