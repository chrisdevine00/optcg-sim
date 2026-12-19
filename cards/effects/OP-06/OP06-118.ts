import type { CardScript } from '../../src/dsl.ts';

/** OP06-118 Roronoa Zoro. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const OP06_118: CardScript = {
  cardId: 'OP06-118',
  textHash: '1259ff0ae00b28',
  verified: {
    source: 'cards/overrides/OP06-118.json (card text in cards/data)',
    date: '2026-12-18',
  },
  abilities: [
    {
      id: 'when-attacking',
      label: 'Rest 1 DON!!: set this Character as active',
      kind: 'auto',
      when: ['whenAttacking'],
      oncePerTurn: true,
      cost: [
        {
          restDon: 1,
        },
      ],
      effect: [
        {
          do: {
            setActive: {
              from: 'self',
              owner: 'you',
            },
          },
        },
      ],
    },
    {
      id: 'activate',
      label: 'Rest 2 DON!!: set this Character as active',
      kind: 'activate',
      when: 'activateMain',
      oncePerTurn: true,
      cost: [
        {
          restDon: 2,
        },
      ],
      effect: [
        {
          do: {
            setActive: {
              from: 'self',
              owner: 'you',
            },
          },
        },
      ],
    },
  ],
};
