import type { CardScript } from '../../src/dsl.ts';

/** ST03-003 Crocodile. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const ST03_003: CardScript = {
  cardId: 'ST03-003',
  textHash: '16208d22b1a24b',
  verified: {
    source: 'cards/overrides/ST03-003.json (card text in cards/data)',
    date: '2026-12-18',
  },
  keywords: ['Blocker'],
  abilities: [
    {
      id: 'on-block',
      label:
        "[DON!! x1] Place up to 1 Character with a cost of 2 or less at the bottom of the owner's deck",
      kind: 'auto',
      when: ['onBlock'],
      conditions: [
        {
          donGiven: 1,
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
                    lte: 2,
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
    'QA-ST03 Q41: if the attacker leaves the field the battle ends',
    'QA-ST03 Q42: your own Character may be chosen',
    '[Blocker] is the keyword on the verified override',
  ],
};
