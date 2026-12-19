import type { CardScript } from '../../src/dsl.ts';

/** EB01-052 Viola. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const EB01_052: CardScript = {
  cardId: 'EB01-052',
  textHash: '103131dd6d91de',
  verified: {
    source: 'cards/overrides/EB01-052.json (card text in cards/data)',
    date: '2026-12-18',
  },
  keywords: ['Blocker'],
  abilities: [
    {
      id: 'on-play',
      label:
        "Choose one: look at all of your opponent's Life cards and place them back in any order; or turn all of your Life cards face-down",
      kind: 'auto',
      when: ['onPlay'],
      effect: [
        {
          chooseOne: [
            // EB-01 wave G3: faces are kept (QA-EB01 Q20).
            [{ do: { lookAtLife: { owner: 'opponent', n: 'all', place: 'anyOrder' } } }],
            // The order does not change (QA-EB01 Q21).
            [{ do: { turnLifeFaceDown: 'all' } }],
          ],
          labels: [
            "Look at all of your opponent's Life cards and place them back in any order",
            'Turn all of your Life cards face-down',
          ],
        },
      ],
    },
  ],
  rulings: [
    'QA-EB01 EB01-052 Q20: face-up Life cards go back face-up, face-down ones face-down',
    'QA-EB01 EB01-052 Q21: turning the Life cards face-down does not change their order',
    'reading (R14): either mode may be chosen even when it changes nothing',
  ],
};
