import type { CardScript } from '../../src/dsl.ts';

/** OP01-089 Crescent Cutlass. Scripted from the verified text in cards/data (docs/research/OP-01-scripting-g4.md). */
export const OP01_089: CardScript = {
  cardId: 'OP01-089',
  textHash: '1c93e4aac1c371',
  verified: {
    source: 'cards/overrides/OP01-089.json (Limitless OP-01 text page and card text in cards/data)',
    date: '2026-12-19',
  },
  abilities: [
    {
      id: 'counter',
      label:
        '[Counter] If your Leader has the "The Seven Warlords of the Sea" type, return up to 1 Character with a cost of 5 or less to the owner\'s hand',
      kind: 'activate',
      when: 'counter',
      effect: [
        {
          if: {
            leader: {
              type: 'The Seven Warlords of the Sea',
            },
          },
          then: [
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
    },
  ],
  rulings: [
    'QA-OP01 Q72: with another Leader type the Event is played and nothing happens; Q73: your own Character may be returned',
    'reading: the Character may belong to either player',
  ],
};
