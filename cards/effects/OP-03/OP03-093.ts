import type { CardScript } from '../../src/dsl.ts';

/** OP03-093 Wanze. Scripted from the verified text in cards/data (docs/research/OP-03-scripting-g4.md). */
export const OP03_093: CardScript = {
  cardId: 'OP03-093',
  textHash: '155f61aa320797',
  verified: {
    source: 'cards/overrides/OP03-093.json (official OP-03 card list, card text in cards/data)',
    date: '2026-12-19',
  },
  abilities: [
    {
      id: 'on-play',
      label:
        '[On Play] You may trash 1 card from your hand: If your Leader\'s type includes "CP", K.O. up to 1 of your opponent\'s Characters with a cost of 1 or less',
      kind: 'auto',
      when: ['onPlay'],
      cost: [
        {
          trash: {
            from: 'hand',
            owner: 'you',
            pick: {
              exactly: 1,
            },
          },
        },
      ],
      effect: [
        {
          if: {
            leader: {
              typeIncludes: 'CP',
            },
          },
          then: [
            {
              do: {
                ko: {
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
              },
            },
          ],
        },
      ],
    },
  ],
  rulings: [
    'reading: the Leader check follows the cost colon, so it is an effect condition: with a non-"CP" Leader the card is still trashed and nothing is K.O.\'d (DECISIONS 2026-11-24)',
  ],
};
