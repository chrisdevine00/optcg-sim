import type { CardScript } from '../../src/dsl.ts';

/** OP04-081 Cavendish. */
export const OP04_081: CardScript = {
  cardId: 'OP04-081',
  textHash: '09ec1c71f5f8a7',
  verified: {
    source: 'cards/overrides/OP04-081.json (card text in cards/data, Limitless page cross-checked)',
    date: '2026-12-18',
  },
  abilities: [
    {
      id: 'attack-active',
      label: '[DON!! x1] This Character can also attack active Characters',
      kind: 'permanent',
      conditions: [{ donGiven: 1 }],
      apply: [{ canAttackActive: { target: { from: 'self', owner: 'you' } } }],
    },
    {
      id: 'when-attacking',
      label:
        "You may rest your Leader: K.O. up to 1 of your opponent's Characters with a cost of 1 or less; then trash 2 cards from the top of your deck",
      kind: 'auto',
      when: ['whenAttacking'],
      cost: [{ rest: { from: 'leader', owner: 'you', pick: { exactly: 1 } } }],
      effect: [
        {
          do: {
            ko: {
              from: 'characters',
              owner: 'opponent',
              filter: { cost: { lte: 1 } },
              pick: { upTo: 1 },
            },
          },
        },
        { do: { mill: { player: 'you', n: 2 } } },
      ],
    },
  ],
  rulings: ['QA-OP04 Q48: the mill is mandatory once the ability is activated'],
};
