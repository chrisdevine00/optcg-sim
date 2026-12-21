import type { CardScript } from '../../src/dsl.ts';

/** P-114 Roronoa Zoro. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const P_114: CardScript = {
  cardId: 'P-114',
  textHash: '1ef17d79daabc8',
  keywords: ['Blocker'],
  verified: {
    source: 'cards/overrides/P-114.json (official Japanese card list, read by hand 2026-12-21)',
    date: '2026-12-21',
  },
  abilities: [
    {
      id: 'end-of-turn',
      label: 'If you have any active DON!! cards, set this Character as active',
      kind: 'auto',
      when: ['endOfYourTurn'],
      effect: [
        {
          if: { cmp: [{ donOnField: 'you', state: 'active' }, '>=', 1] },
          then: [{ do: { setActive: { from: 'self', owner: 'you' } } }],
        },
      ],
    },
  ],
  rulings: [
    'reading: no colon before the "If", so an effect `if` read when it resolves; active DON!! set active by another [End of Your Turn] effect count (QA-OP04 Q19)',
  ],
};
