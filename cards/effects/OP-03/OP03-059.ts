import type { CardScript } from '../../src/dsl.ts';

/** OP03-059 Kaku. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const OP03_059: CardScript = {
  cardId: 'OP03-059',
  textHash: '048414a2f5665a',
  verified: {
    source:
      'cards/overrides/OP03-059.json (official card list cross-check, card text in cards/data)',
    date: '2026-12-18',
  },
  abilities: [
    {
      id: 'attack',
      label: 'DON!! -1: this Character gains [Banish] during this battle',
      kind: 'auto',
      when: ['whenAttacking'],
      cost: [{ donMinus: 1 }],
      effect: [
        {
          do: {
            grant: {
              target: { from: 'self', owner: 'you' },
              keyword: 'Banish',
              duration: 'battle',
            },
          },
        },
      ],
    },
  ],
};
