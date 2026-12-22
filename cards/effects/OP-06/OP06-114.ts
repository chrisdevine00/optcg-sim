import type { CardScript } from '../../src/dsl.ts';

/** OP06-114 Wyper. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const OP06_114: CardScript = {
  cardId: 'OP06-114',
  textHash: '12b6b80e6c64d4',
  verified: {
    source: 'cards/overrides/OP06-114.json (Limitless page, cross-checked)',
    date: '2026-12-18',
  },
  abilities: [
    {
      id: 'on-play',
      label:
        "Place 1 Stage with a cost of 1 at the bottom of the owner's deck: look at 5; reveal up to 1 [Upper Yard] or {Shandian Warrior} card to hand; rest to the bottom in any order",
      kind: 'auto',
      when: ['onPlay'],
      cost: [
        {
          move: { from: 'stage', owner: 'any', filter: { cost: { eq: 1 } }, pick: { exactly: 1 } },
          to: { zone: 'deck', position: 'bottom' },
        },
      ],
      effect: [
        {
          do: {
            lookAtTop: {
              n: 5,
              take: [
                {
                  pick: { upTo: 1 },
                  filter: { any: [{ name: 'Upper Yard' }, { type: 'Shandian Warrior' }] },
                  reveal: true,
                  to: 'hand',
                },
              ],
              rest: 'bottomAnyOrder',
            },
          },
        },
      ],
    },
  ],
  rulings: [
    "QA-OP06 Q53: the opponent's Stage with a cost of 1 may be placed at the bottom of their deck (OP-06 wave G1)",
    'owner (2026-12-21): a cost is not an effect, so an opponent\'s card that cannot be removed by your opponent\'s effects may pay, and their "removed by your opponent\'s effect" watchers and replacements ignore it; an unqualified "leaves the field" watcher still sees it',
  ],
};
