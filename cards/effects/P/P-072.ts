import type { CardScript } from '../../src/dsl.ts';

/** P-072 Ryuma. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const P_072: CardScript = {
  cardId: 'P-072',
  textHash: '16f8dda5f1ca36',
  verified: { source: 'cards/overrides/P-072.json (card text in cards/data)', date: '2026-12-21' },
  abilities: [
    {
      id: 'on-play-ko',
      label:
        "[On Play]/[On K.O.] Rest up to 1 of your opponent's Characters with a cost of 4 or less",
      kind: 'auto',
      when: ['onPlay', 'onKO'],
      effect: [
        {
          do: {
            rest: {
              from: 'characters',
              owner: 'opponent',
              filter: { cost: { lte: 4 } },
              pick: { upTo: 1 },
            },
          },
        },
      ],
    },
  ],
};
