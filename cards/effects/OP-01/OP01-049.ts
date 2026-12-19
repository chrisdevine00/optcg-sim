import type { CardScript } from '../../src/dsl.ts';

/** OP01-049 Bepo. Scripted from the verified text in cards/data (docs/research/OP-01-scripting-g3.md). */
export const OP01_049: CardScript = {
  cardId: 'OP01-049',
  textHash: '16f45915931742',
  verified: {
    source: 'cards/overrides/OP01-049.json (Limitless cross-check, card text in cards/data)',
    date: '2026-12-19',
  },
  abilities: [
    {
      id: 'when-attacking',
      label:
        '[DON!! x1][When Attacking] Play up to 1 {Heart Pirates} Character card other than [Bepo] with a cost of 4 or less from your hand',
      kind: 'auto',
      when: ['whenAttacking'],
      conditions: [{ donGiven: 1 }],
      effect: [
        {
          do: {
            play: {
              what: {
                from: 'hand',
                owner: 'you',
                filter: {
                  all: [
                    { category: ['Character'] },
                    { type: 'Heart Pirates' },
                    { not: { name: 'Bepo' } },
                    { cost: { lte: 4 } },
                  ],
                },
                pick: { upTo: 1 },
              },
            },
          },
        },
      ],
    },
  ],
  rulings: [
    'QA-OP01 Q33: with 5 Characters Bepo may be trashed by the play; he leaves the field and the battle ends',
    'text fix (override): "type Character card" (the official list and Limitless)',
  ],
};
