import type { CardScript } from '../../src/dsl.ts';

/** ST03-016 Thrust Pad Cannon. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const ST03_016: CardScript = {
  cardId: 'ST03-016',
  textHash: '032a1d60076322',
  verified: {
    source: 'cards/overrides/ST03-016.json (card text in cards/data)',
    date: '2026-12-18',
  },
  abilities: [
    {
      id: 'counter',
      label: "Return up to 1 Character with a cost of 3 or less to the owner's hand",
      kind: 'activate',
      when: 'counter',
      effect: [
        {
          do: {
            move: {
              what: {
                from: 'characters',
                owner: 'any',
                filter: {
                  cost: {
                    lte: 3,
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
    {
      id: 'trigger',
      label: "Activate this card's [Counter] effect",
      kind: 'trigger',
      effect: [
        {
          do: {
            activate: {
              ability: 'counter',
              of: 'self',
            },
          },
        },
      ],
    },
  ],
  rulings: [
    'QA-ST03 Q51: if the attacker or the attacked Character leaves, the battle ends',
    'QA-ST03 Q52: your own Character may be returned',
    "QA-ST03 Q53: a returned Character's [Counter] can still be used in that battle",
  ],
};
