import type { CardScript } from '../../src/dsl.ts';

/** OP08-085 Jinbe. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const OP08_085: CardScript = {
  cardId: 'OP08-085',
  textHash: '16349925ee7dd6',
  verified: {
    source: 'cards/overrides/OP08-085.json (Limitless page, cross-checked 2026-11-24)',
    date: '2026-11-24',
  },
  abilities: [
    {
      id: 'when-attacking',
      label:
        "[DON!! x1] If you have a Character with cost 8 or more, K.O. up to 1 of your opponent's Characters with cost 4 or less",
      kind: 'auto',
      when: ['whenAttacking'],
      conditions: [
        {
          donGiven: 1,
        },
      ],
      effect: [
        {
          if: {
            exists: {
              from: 'characters',
              owner: 'you',
              filter: {
                cost: {
                  gte: 8,
                },
              },
            },
          },
          then: [
            {
              do: {
                ko: {
                  from: 'characters',
                  owner: 'opponent',
                  filter: {
                    cost: {
                      lte: 4,
                    },
                  },
                  pick: {
                    upTo: 1,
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
