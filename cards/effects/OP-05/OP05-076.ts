import type { CardScript } from '../../src/dsl.ts';

/**
 * OP05-076 When You're at Sea You Fight against Pirates!!. Scripted from the verified text in
 * cards/data (effect-dsl.md E-D1). A block-2 card, scripted as a named exception to the block-2
 * hold because the owner's Luffy EB02-010 list runs it (DECISIONS 2026-11-30).
 */
export const OP05_076: CardScript = {
  cardId: 'OP05-076',
  textHash: '1ef3ce680c3d4a',
  verified: {
    source: 'cards/overrides/OP05-076.json (Limitless page, checked 2026-11-30)',
    date: '2026-11-30',
  },
  abilities: [
    {
      id: 'main',
      label:
        'Look at 3, reveal up to 1 {Straw Hat Crew}, {Kid Pirates} or {Heart Pirates} card to hand, the rest to the bottom',
      kind: 'activate',
      when: 'main',
      effect: [
        {
          do: {
            lookAtTop: {
              n: 3,
              take: [
                {
                  pick: { upTo: 1 },
                  filter: {
                    any: [
                      { type: 'Straw Hat Crew' },
                      { type: 'Kid Pirates' },
                      { type: 'Heart Pirates' },
                    ],
                  },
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
    {
      id: 'trigger',
      label: "Activate this card's [Main] effect",
      kind: 'trigger',
      effect: [{ do: { activate: { ability: 'main', of: 'self' } } }],
    },
  ],
  rulings: [
    'Read: each quoted type is the exact type (effect-dsl 1.5); any card category qualifies ("type card")',
    'CR 8-4-4-2: a search may take nothing even with a match in the 3 cards',
    'This Event is a {Land of Wano} card, so a second copy among the 3 is not a candidate',
  ],
};
