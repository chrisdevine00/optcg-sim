import type { CardScript } from '../../src/dsl.ts';

/** OP08-066 Charlotte Brulee. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const OP08_066: CardScript = {
  cardId: 'OP08-066',
  textHash: '06fec9ff6c93df',
  verified: {
    source: 'cards/overrides/OP08-066.json (Limitless page, cross-checked 2026-11-24)',
    date: '2026-11-24',
  },
  keywords: ['Blocker'],
  abilities: [
    {
      id: 'on-ko',
      label: 'Add up to 1 DON!! from your DON!! deck and rest it',
      kind: 'auto',
      when: ['onKO'],
      effect: [
        {
          do: {
            addDon: [
              {
                n: 1,
                state: 'rested',
                upTo: true,
              },
            ],
          },
        },
      ],
    },
  ],
};
