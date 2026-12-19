import type { CardScript } from '../../src/dsl.ts';

/** OP04-102 Kin'emon. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const OP04_102: CardScript = {
  cardId: 'OP04-102',
  textHash: '0e395eb0695335',
  verified: {
    source: 'cards/overrides/OP04-102.json (Limitless page, cross-checked 2026-12-18)',
    date: '2026-12-18',
  },
  abilities: [
    {
      id: 'activate',
      kind: 'activate',
      when: 'activateMain',
      oncePerTurn: true,
      label: '(1), add 1 Life card to your hand: set this Character as active',
      cost: [
        {
          restDon: 1,
        },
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
            setActive: {
              from: 'self',
              owner: 'you',
            },
          },
        },
      ],
    },
  ],
  rulings: ['EB01-056 cost shape: top or bottom Life to hand is not damage (no [Trigger])'],
};
