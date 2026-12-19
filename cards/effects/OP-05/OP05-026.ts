import type { CardScript } from '../../src/dsl.ts';

/** OP05-026 Sarquiss. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const OP05_026: CardScript = {
  cardId: 'OP05-026',
  textHash: '17d73eaebd77fa',
  verified: {
    source: 'cards/overrides/OP05-026.json (card text in cards/data)',
    date: '2026-12-18',
  },
  abilities: [
    {
      id: 'when-attacking',
      label:
        'Once per turn [DON!! x1]: you may rest 1 of your Characters with a cost of 3 or more: set this Character as active',
      kind: 'auto',
      when: ['whenAttacking'],
      oncePerTurn: true,
      conditions: [{ donGiven: 1 }],
      cost: [
        {
          rest: {
            from: 'characters',
            owner: 'you',
            filter: { cost: { gte: 3 } },
            pick: { exactly: 1 },
          },
        },
      ],
      effect: [{ do: { setActive: { from: 'self', owner: 'you' } } }],
    },
  ],
  rulings: [
    'Reading (as OP14-038): the cost rests an active Character with a cost of 3 or more; the attacking Sarquiss is already rested so cannot pay it for himself',
  ],
};
