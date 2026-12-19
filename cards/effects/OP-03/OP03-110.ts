import type { CardScript } from '../../src/dsl.ts';

/** OP03-110 Charlotte Smoothie. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const OP03_110: CardScript = {
  cardId: 'OP03-110',
  textHash: '00f499838c1236',
  verified: {
    source:
      'cards/overrides/OP03-110.json (official card list cross-check, card text in cards/data)',
    date: '2026-12-18',
  },
  abilities: [
    {
      id: 'attack',
      label:
        '[When Attacking] You may add 1 card from the top or bottom of your Life cards to your hand: this Character gains +2000 power during this battle',
      kind: 'auto',
      when: ['whenAttacking'],
      cost: [
        {
          lifeToHand: {
            from: 'topOrBottom',
            n: 1,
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
              amount: 2000,
              duration: 'battle',
            },
          },
        },
      ],
    },
    {
      id: 'trigger',
      label: 'You may trash 1 card from your hand: play this card',
      kind: 'trigger',
      cost: [
        {
          trash: {
            from: 'hand',
            owner: 'you',
            pick: {
              exactly: 1,
            },
          },
        },
      ],
      effect: [
        {
          do: {
            play: {
              what: {
                from: 'self',
                owner: 'you',
              },
            },
          },
        },
      ],
    },
  ],
  rulings: ['reading: adding a Life card to the hand is not damage (no [Trigger])'],
};
