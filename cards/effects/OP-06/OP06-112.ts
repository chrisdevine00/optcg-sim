import type { CardScript } from '../../src/dsl.ts';

/** OP06-112 Raizo. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const OP06_112: CardScript = {
  cardId: 'OP06-112',
  textHash: '05fe12bc0358a6',
  verified: {
    source: 'cards/overrides/OP06-112.json (card text in cards/data)',
    date: '2026-12-18',
  },
  abilities: [
    {
      id: 'when-attacking',
      label: "Trash 1 card from your hand: rest up to 1 of your opponent's DON!! cards",
      kind: 'auto',
      when: ['whenAttacking'],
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
            rest: {
              from: 'donCostArea',
              owner: 'opponent',
              pick: {
                upTo: 1,
              },
            },
          },
        },
      ],
    },
    {
      id: 'trigger',
      label: 'If your opponent has 3 or less Life cards, play this card',
      kind: 'trigger',
      effect: [
        {
          if: {
            cmp: [
              {
                life: 'opponent',
              },
              '<=',
              3,
            ],
          },
          then: [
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
    },
  ],
};
