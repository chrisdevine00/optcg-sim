import type { CardScript } from '../../src/dsl.ts';

/** OP08-118 Silvers Rayleigh. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const OP08_118: CardScript = {
  cardId: 'OP08-118',
  textHash: '02f5df487b1e3a',
  verified: {
    source: 'cards/overrides/OP08-118.json (card text in cards/data)',
    date: '2026-12-18',
  },
  abilities: [
    {
      id: 'on-play',
      label:
        "Give 1 opposing Character -3000 and another -2000 until the end of the opponent's next turn; then K.O. up to 1 opposing Character with 3000 power or less",
      kind: 'auto',
      when: ['onPlay'],
      effect: [
        {
          do: {
            power: {
              target: { from: 'characters', owner: 'opponent', pick: { upTo: 1 }, bind: 'big' },
              amount: -3000,
              duration: 'untilEndOfOpponentsNextTurn',
            },
          },
        },
        {
          do: {
            power: {
              target: {
                from: 'characters',
                owner: 'opponent',
                filter: { not: { ref: 'big' } },
                pick: { upTo: 1 },
              },
              amount: -2000,
              duration: 'untilEndOfOpponentsNextTurn',
            },
          },
        },
        {
          do: {
            ko: {
              from: 'characters',
              owner: 'opponent',
              filter: { power: { lte: 3000 } },
              pick: { upTo: 1 },
            },
          },
        },
      ],
    },
  ],
  rulings: [
    'QA-OP08 Q25: the -3000, the -2000 and the K.O. may all be different cards; reading R8: with only one Character selected you choose which amount it gets (the -3000 target is asked first)',
    'reading: the K.O. clause reads current power after the minus, so a Character just lowered to 3000 or less is a candidate',
  ],
};
