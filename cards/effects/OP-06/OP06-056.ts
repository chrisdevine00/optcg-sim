import type { CardScript } from '../../src/dsl.ts';

/** OP06-056 Ama no Murakumo Sword. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const OP06_056: CardScript = {
  cardId: 'OP06-056',
  textHash: '0003f840bf94d8',
  verified: {
    source: 'cards/overrides/OP06-056.json (Limitless page, cross-checked)',
    date: '2026-12-18',
  },
  abilities: [
    {
      id: 'main',
      label:
        "Place up to 1 opponent Character with a cost of 2 or less and up to 1 with a cost of 1 or less at the bottom of the owner's deck in any order",
      kind: 'activate',
      when: 'main',
      effect: [
        {
          do: {
            select: {
              from: 'characters',
              owner: 'opponent',
              filter: { cost: { lte: 2 } },
              pick: { upTo: 1 },
              bind: 'A',
            },
          },
        },
        {
          do: {
            select: {
              from: 'characters',
              owner: 'opponent',
              filter: { all: [{ cost: { lte: 1 } }, { not: { ref: 'A' } }] },
              pick: { upTo: 1 },
              bind: 'B',
            },
          },
        },
        {
          do: {
            move: {
              what: {
                from: 'characters',
                owner: 'opponent',
                filter: { any: [{ ref: 'A' }, { ref: 'B' }] },
              },
              to: { zone: 'deck', position: 'bottom' },
            },
          },
        },
      ],
    },
    {
      id: 'trigger',
      label: "Activate this card's [Main] effect",
      kind: 'trigger',
      effect: [{ do: { activate: { ability: 'main', of: 'self' } } }],
    },
  ],
  rulings: [
    'QA-OP06 Q25, Q26: when both Characters go to the deck bottom their owner decides the order and the other player is not told it (as OP06-058)',
  ],
};
