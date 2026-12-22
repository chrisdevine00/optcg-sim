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
          // owner (2026-12-21): only a second selected Character gets -2000; with none chosen for
          // -3000 there is no "other", so the -2000 is skipped.
          if: { cmp: [{ refCount: 'big' }, '>=', 1] },
          then: [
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
          ],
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
    'QA-OP08 Q25: the -3000, the -2000 and the K.O. may all be different cards; owner (2026-12-21, reading R8): the -3000 target is asked first and the -2000 one only if a -3000 target was chosen, so a single selected Character always gets -3000; with two the player chooses which gets -3000',
    'reading: the K.O. clause reads current power after the minus, so a Character just lowered to 3000 or less is a candidate',
  ],
};
