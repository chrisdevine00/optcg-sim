import type { CardScript } from '../../src/dsl.ts';

/** ST38-004 Miss.Goldenweek(Marianne). Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const ST38_004: CardScript = {
  cardId: 'ST38-004',
  textHash: '00a8f60a9e91bf',
  verified: {
    source: 'cards/overrides/ST38-004.json (card text in cards/data)',
    date: '2026-12-15',
  },
  abilities: [
    {
      id: 'on-play-ko',
      label:
        "[On Play]/[On K.O.] Return up to 1 Character with a cost of 2 or less to the owner's hand",
      kind: 'auto',
      when: ['onPlay', 'onKO'],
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
                zone: 'hand',
              },
            },
          },
        },
      ],
    },
  ],
  rulings: ['reading: "1 Character" is either player\'s'],
};
