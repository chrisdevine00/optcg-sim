import type { CardScript } from '../../src/dsl.ts';

/** OP08-005 Chess. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const OP08_005: CardScript = {
  cardId: 'OP08-005',
  textHash: '001c5ddfa5c7d1',
  verified: {
    source: 'cards/overrides/OP08-005.json (card text in cards/data)',
    date: '2026-12-18',
  },
  abilities: [
    {
      id: 'on-play',
      label:
        'Give up to 1 opposing Character -2000 power; then if you do not have [Kuromarimo], play up to 1 from hand',
      kind: 'auto',
      when: ['onPlay'],
      effect: [
        {
          do: {
            power: {
              target: { from: 'characters', owner: 'opponent', pick: { upTo: 1 } },
              amount: -2000,
              duration: 'thisTurn',
            },
          },
        },
        {
          if: {
            none: {
              from: 'characters',
              owner: 'you',
              filter: { name: 'Kuromarimo' },
              pick: { upTo: 1 },
            },
          },
          then: [
            {
              do: {
                play: {
                  what: {
                    from: 'hand',
                    owner: 'you',
                    filter: { name: 'Kuromarimo' },
                    pick: { upTo: 1 },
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
    'reading R16: "have" means on your field; a [Kuromarimo] in hand does not stop the play',
  ],
};
