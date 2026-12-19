import type { CardScript } from '../../src/dsl.ts';

/** OP08-055 Phoenix Brand. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const OP08_055: CardScript = {
  cardId: 'OP08-055',
  textHash: '0e50fa0fc114c6',
  verified: {
    source: 'cards/overrides/OP08-055.json (Limitless page, cross-checked 2026-12-18)',
    date: '2026-12-18',
  },
  abilities: [
    {
      id: 'main',
      label:
        "You may reveal 2 Whitebeard Pirates cards from your hand: place up to 1 Character with cost 6 or less at the bottom of its owner's deck",
      kind: 'activate',
      when: 'main',
      costOptional: true,
      cost: [
        {
          reveal: {
            from: 'hand',
            owner: 'you',
            filter: {
              typeIncludes: 'Whitebeard Pirates',
            },
            pick: {
              exactly: 2,
            },
          },
        },
      ],
      effect: [
        {
          do: {
            move: {
              what: {
                from: 'characters',
                owner: 'any',
                filter: {
                  cost: {
                    lte: 6,
                  },
                },
                pick: {
                  upTo: 1,
                },
              },
              to: {
                zone: 'deck',
                position: 'bottom',
              },
            },
          },
        },
      ],
    },
  ],
  rulings: [
    'QA-OP08 Q14: the Character may be either player\'s and goes to the bottom of its owner\'s deck; the 2 revealed cards stay in the hand; "You may" is a costOptional (the Event is paid and trashed even if the cost is declined)',
  ],
};
