import type { CardScript } from '../../src/dsl.ts';

/** OP08-086 Ginrummy. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const OP08_086: CardScript = {
  cardId: 'OP08-086',
  textHash: '03facfed93bc81',
  verified: {
    source: 'cards/overrides/OP08-086.json (card text in cards/data)',
    date: '2026-12-18',
  },
  abilities: [
    {
      id: 'on-play',
      label:
        'If your opponent has a Character with a cost of 0, draw 2 cards and trash 2 cards from your hand',
      kind: 'auto',
      when: ['onPlay'],
      effect: [
        {
          if: {
            exists: {
              from: 'characters',
              owner: 'opponent',
              filter: {
                cost: {
                  eq: 0,
                },
              },
            },
          },
          then: [
            {
              do: {
                draw: 2,
              },
            },
            {
              do: {
                trashFromHand: {
                  from: 'hand',
                  owner: 'you',
                  pick: {
                    exactly: 2,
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
