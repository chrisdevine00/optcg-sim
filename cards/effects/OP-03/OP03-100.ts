import type { CardScript } from '../../src/dsl.ts';

/** OP03-100 Kingbaum. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const OP03_100: CardScript = {
  cardId: 'OP03-100',
  textHash: '166eba90185811',
  verified: {
    source:
      'cards/overrides/OP03-100.json (official card list cross-check, card text in cards/data)',
    date: '2026-12-18',
  },
  abilities: [
    {
      id: 'trigger',
      label: 'You may trash 1 card from the top or bottom of your Life cards: play this card',
      kind: 'trigger',
      cost: [
        {
          trashLife: {
            n: 1,
            from: 'topOrBottom',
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
  rulings: [
    'QA-OP03 Q43: the revealed Life card has already left the Life area, so with no other Life card the cost cannot be paid',
  ],
};
