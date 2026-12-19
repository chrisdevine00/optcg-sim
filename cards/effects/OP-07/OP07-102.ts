import type { CardScript } from '../../src/dsl.ts';

/** OP07-102 Jinbe. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const OP07_102: CardScript = {
  cardId: 'OP07-102',
  textHash: '14a0e824b69ecc',
  verified: {
    source: 'cards/overrides/OP07-102.json (card text in cards/data)',
    date: '2026-12-18',
  },
  abilities: [
    {
      id: 'trigger',
      kind: 'trigger',
      label:
        "Return up to 1 of the opponent's Characters with cost 4 or less to the hand and add this card to your hand",
      effect: [
        {
          do: {
            move: {
              what: {
                from: 'characters',
                owner: 'opponent',
                filter: {
                  cost: {
                    lte: 4,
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
        {
          do: {
            move: {
              what: {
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
          },
        },
      ],
    },
  ],
  rulings: [
    'reading (as OP12-109): "and add this card to your hand" is not conditioned on the return: the card goes to the hand whether or not a Character was returned; the return is "up to 1", asked at max 0 with no target',
  ],
};
