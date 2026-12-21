import type { CardScript } from '../../src/dsl.ts';

/** P-077 Ulti. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const P_077: CardScript = {
  cardId: 'P-077',
  textHash: '097e470df60f26',
  verified: { source: 'cards/overrides/P-077.json (card text in cards/data)', date: '2026-12-21' },
  abilities: [
    {
      id: 'don-returned',
      label:
        '[Once Per Turn] When 2 or more DON!! on your field are returned to your DON!! deck, add up to 1 DON!! from your DON!! deck and rest it; then set up to 1 of your purple Stages as active',
      kind: 'auto',
      when: [{ event: 'donReturned', owner: 'you', min: 2 }],
      oncePerTurn: true,
      effect: [
        { do: { addDon: [{ n: 1, state: 'rested', upTo: true }] } },
        {
          do: {
            setActive: {
              from: 'stage',
              owner: 'you',
              filter: { color: 'Purple' },
              pick: { upTo: 1 },
            },
          },
        },
      ],
    },
  ],
  rulings: [
    "reading (audit R1): no [Your Turn], so it fires on either turn and for any cause (your DON!! -N cost, the opponent's effect); once per instruction that returns 2 or more; the Stage part runs whether or not a DON!! was added",
  ],
};
