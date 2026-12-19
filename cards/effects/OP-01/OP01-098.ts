import type { CardScript } from '../../src/dsl.ts';

/** OP01-098 Kurozumi Orochi. Scripted from the verified text in cards/data (OP-01 wave G1). */
export const OP01_098: CardScript = {
  cardId: 'OP01-098',
  textHash: '1213382dbf2109',
  verified: {
    source:
      'cards/overrides/OP01-098.json (official OP-01 card list, series 569101, Errata Card text, read 2026-12-19)',
    date: '2026-12-19',
  },
  abilities: [
    {
      id: 'on-play',
      label:
        'Reveal up to 1 [Artificial Devil Fruit SMILE] from your deck and add it to your hand. Then, shuffle your deck',
      kind: 'auto',
      when: ['onPlay'],
      effect: [
        {
          do: {
            move: {
              what: {
                from: 'deck',
                owner: 'you',
                filter: { name: 'Artificial Devil Fruit SMILE' },
                pick: { upTo: 1 },
                reveal: true,
              },
              to: { zone: 'hand' },
            },
          },
        },
        { do: { shuffleDeck: 'you' } },
      ],
    },
  ],
  rulings: [
    'reading (audit R20): the whole deck is searched, the card taken is shown to both players, and the deck is shuffled even when nothing is taken (OP-01 wave G1)',
  ],
};
