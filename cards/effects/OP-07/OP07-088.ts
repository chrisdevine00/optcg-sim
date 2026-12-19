import type { CardScript } from '../../src/dsl.ts';

/** OP07-088 Hattori. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const OP07_088: CardScript = {
  cardId: 'OP07-088',
  textHash: '141efbf43aa75e',
  verified: {
    source: 'cards/overrides/OP07-088.json (card text in cards/data)',
    date: '2026-12-18',
  },
  abilities: [
    {
      id: 'on-play',
      kind: 'auto',
      when: ['onPlay'],
      conditions: [
        {
          yourTurn: true,
        },
      ],
      label:
        'Up to 1 of your [Rob Lucci] Leader or Character cards gains +2000 power during this turn',
      effect: [
        {
          do: {
            power: {
              target: {
                from: ['leader', 'characters'],
                owner: 'you',
                filter: {
                  name: 'Rob Lucci',
                },
                pick: {
                  upTo: 1,
                },
              },
              amount: 2000,
              duration: 'thisTurn',
            },
          },
        },
      ],
    },
  ],
};
