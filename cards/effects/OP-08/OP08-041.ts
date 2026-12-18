import type { CardScript } from '../../src/dsl.ts';

/** OP08-041 Aphelandra. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const OP08_041: CardScript = {
  cardId: 'OP08-041',
  textHash: '0d6d3668636ce6',
  verified: {
    source: 'cards/overrides/OP08-041.json (card text in cards/data)',
    date: '2026-12-18',
  },
  abilities: [
    {
      id: 'activate',
      label:
        "You may return this Character to the hand: if your Leader has the {Kuja Pirates} type, place up to 1 opponent Character with cost 1 or less at the bottom of its owner's deck",
      kind: 'activate',
      when: 'activateMain',
      cost: [
        {
          move: {
            from: 'self',
            owner: 'you',
            pick: {
              exactly: 1,
            },
          },
          to: {
            zone: 'hand',
          },
        },
      ],
      effect: [
        {
          if: {
            leader: {
              type: 'Kuja Pirates',
            },
          },
          then: [
            {
              do: {
                move: {
                  what: {
                    from: 'characters',
                    owner: 'opponent',
                    filter: {
                      cost: {
                        lte: 1,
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
    },
  ],
};
