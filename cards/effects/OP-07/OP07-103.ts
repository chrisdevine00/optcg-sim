import type { CardScript } from '../../src/dsl.ts';

/** OP07-103 Tony Tony.Chopper. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const OP07_103: CardScript = {
  cardId: 'OP07-103',
  textHash: '00f7cee7dc5c8a',
  verified: {
    source: 'cards/overrides/OP07-103.json (card text in cards/data)',
    date: '2026-12-18',
  },
  abilities: [
    {
      id: 'trigger',
      kind: 'trigger',
      label:
        'Up to 1 of your {Egghead} Characters gains [Blocker] during this turn; add this card to your hand',
      effect: [
        {
          do: {
            grant: {
              target: {
                from: 'characters',
                owner: 'you',
                filter: {
                  type: 'Egghead',
                },
                pick: {
                  upTo: 1,
                },
              },
              keyword: 'Blocker',
              duration: 'thisTurn',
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
    'reading (as OP12-109): "Then, add this card to your hand" is not conditioned on the grant: the card goes to the hand even when no Character was chosen',
  ],
};
