import type { CardScript } from '../../src/dsl.ts';

/** ST03-001 Crocodile. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const ST03_001: CardScript = {
  cardId: 'ST03-001',
  textHash: '003b2453ce0678',
  verified: {
    source: 'cards/overrides/ST03-001.json (card text in cards/data)',
    date: '2026-12-18',
  },
  abilities: [
    {
      id: 'activate',
      label: "DON!! -4: return up to 1 Character with a cost of 5 or less to the owner's hand",
      kind: 'activate',
      when: 'activateMain',
      oncePerTurn: true,
      cost: [
        {
          donMinus: 4,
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
                    lte: 5,
                  },
                },
                pick: {
                  upTo: 1,
                },
              },
              to: {
                zone: 'hand',
              },
            },
          },
        },
      ],
    },
  ],
  rulings: [
    'reading (Q40): a Character of either player, your own included; DON!! -4 is the optional cost and Once Per Turn is spent on activation',
  ],
};
