import type { CardScript } from '../../src/dsl.ts';

/** OP06-057 But I Will Never Doubt a Woman's Tears!!!!. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const OP06_057: CardScript = {
  cardId: 'OP06-057',
  textHash: '138fa574e074bc',
  verified: {
    source: 'cards/overrides/OP06-057.json (Limitless page, cross-checked)',
    date: '2026-12-18',
  },
  abilities: [
    {
      id: 'main',
      label:
        'Up to 1 Leader or Character gains +1000 power; then reveal the top card, play up to 1 Character with a cost of 2 from it, and place the rest at the top or bottom of your deck',
      kind: 'activate',
      when: 'main',
      effect: [
        {
          do: {
            power: {
              target: { from: ['leader', 'characters'], owner: 'you', pick: { upTo: 1 } },
              amount: 1000,
              duration: 'thisTurn',
            },
          },
        },
        { do: { reveal: { from: 'deckTop', n: 1, bind: 'revealed' } } },
        {
          do: {
            play: {
              what: {
                from: 'deckTop',
                owner: 'you',
                filter: {
                  all: [{ ref: 'revealed' }, { category: ['Character'] }, { cost: { eq: 2 } }],
                },
                pick: { upTo: 1 },
              },
            },
          },
          label: 'played',
        },
        {
          if: { not: { did: 'played' } },
          then: [{ do: { lookAtTop: { n: 1, take: [], rest: 'topOrBottomAnyOrder' } } }],
        },
      ],
    },
    {
      id: 'trigger',
      label: 'Play up to 1 Character with a cost of 2 from your hand',
      kind: 'trigger',
      effect: [
        {
          do: {
            play: {
              what: {
                from: 'hand',
                owner: 'you',
                filter: { all: [{ category: ['Character'] }, { cost: { eq: 2 } }] },
                pick: { upTo: 1 },
              },
            },
          },
        },
      ],
    },
  ],
  rulings: [
    'R16: "the rest" is the revealed card when it was not played; the player picks the top or bottom after seeing it; a played card leaves nothing to place; "up to 1" may be declined (then the card is placed)',
  ],
};
