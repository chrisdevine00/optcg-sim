import type { CardScript } from '../../src/dsl.ts';

/** P-152 Edward.Newgate. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const P_152: CardScript = {
  cardId: 'P-152',
  textHash: '0f650db9f1936c',
  verified: {
    source: 'cards/overrides/P-152.json (card text in cards/data)',
    date: '2026-12-15',
  },
  abilities: [
    {
      id: 'on-play',
      label:
        "Your Leader and all of your Characters gain +2000 power during this turn; then K.O. up to 1 of your opponent's Characters with 3000 power or less",
      kind: 'auto',
      when: ['onPlay'],
      effect: [
        {
          do: {
            power: {
              target: {
                from: ['leader', 'characters'],
                owner: 'you',
              },
              amount: 2000,
              duration: 'thisTurn',
            },
          },
        },
        {
          do: {
            ko: {
              from: 'characters',
              owner: 'opponent',
              filter: {
                power: {
                  lte: 3000,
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
  rulings: [
    'reading: the +2000 goes to the Leader and the Characters on the field when it resolves, this one included; a Character played later does not get it',
  ],
};
