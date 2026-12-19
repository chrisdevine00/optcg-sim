import type { CardScript } from '../../src/dsl.ts';

/** OP05-047 Basil Hawkins. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const OP05_047: CardScript = {
  cardId: 'OP05-047',
  textHash: '0533504353feb8',
  verified: {
    source: 'cards/overrides/OP05-047.json (card text in cards/data)',
    date: '2026-11-24',
  },
  keywords: ['Blocker'],
  abilities: [
    {
      id: 'on-block',
      label:
        'If you have 3 or less cards in your hand, draw 1 card; then this Character gains +1000 power during this battle',
      kind: 'auto',
      when: ['onBlock'],
      effect: [
        {
          if: {
            cmp: [
              {
                hand: 'you',
              },
              '<=',
              3,
            ],
          },
          then: [
            {
              do: {
                draw: 1,
              },
            },
            {
              do: {
                power: {
                  target: {
                    from: 'self',
                    owner: 'you',
                  },
                  amount: 1000,
                  duration: 'battle',
                },
              },
            },
          ],
        },
      ],
    },
  ],
  rulings: [
    'QA-OP05 Q21: the +1000 is part of the hand condition (4 or more cards: nothing at all)',
    'QA-OP05 Q22: the hand is counted when [On Block] resolves, before the Counter Step; a hand that shrinks later does not enable it',
  ],
};
