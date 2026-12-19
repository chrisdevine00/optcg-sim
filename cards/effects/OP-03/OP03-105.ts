import type { CardScript } from '../../src/dsl.ts';

/** OP03-105 Charlotte Oven. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const OP03_105: CardScript = {
  cardId: 'OP03-105',
  textHash: '158e613b386856',
  verified: {
    source:
      'cards/overrides/OP03-105.json (official card list cross-check, card text in cards/data)',
    date: '2026-12-18',
  },
  abilities: [
    {
      id: 'attack',
      label:
        '[DON!! x1] You may trash 1 card with a [Trigger] from your hand: this Character gains +3000 power during this battle',
      kind: 'auto',
      when: ['whenAttacking'],
      conditions: [
        {
          donGiven: 1,
        },
      ],
      cost: [
        {
          trash: {
            from: 'hand',
            owner: 'you',
            pick: {
              exactly: 1,
            },
            filter: {
              hasTrigger: true,
            },
          },
        },
      ],
      effect: [
        {
          do: {
            power: {
              target: {
                from: 'self',
                owner: 'you',
              },
              amount: 3000,
              duration: 'battle',
            },
          },
        },
      ],
    },
  ],
};
