import type { CardScript } from '../../src/dsl.ts';

/** OP06-074 Zephyr. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const OP06_074: CardScript = {
  cardId: 'OP06-074',
  textHash: '0da96b315e9aaf',
  verified: {
    source:
      'cards/overrides/OP06-074.json (official card list / Limitless page cross-check, card text in cards/data)',
    date: '2026-12-18',
  },
  abilities: [
    {
      id: 'on-play',
      label:
        "DON!! −1: negate the effect of up to 1 of your opponent's Characters this turn; then if it has 5000 power or less, K.O. it",
      kind: 'auto',
      when: ['onPlay'],
      cost: [
        {
          donMinus: 1,
        },
      ],
      effect: [
        {
          do: {
            negate: {
              target: {
                from: 'characters',
                owner: 'opponent',
                pick: {
                  upTo: 1,
                },
                bind: 'z',
              },
              duration: 'thisTurn',
            },
          },
        },
        {
          if: {
            ref: 'z',
            matches: {
              power: {
                lte: 5000,
              },
            },
          },
          then: [
            {
              do: {
                ko: {
                  from: 'characters',
                  owner: 'opponent',
                  filter: {
                    ref: 'z',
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
    'QA-OP06 Q32: negating does not reset power (a lowered or raised power counts); Q33: the K.O. does not fire its [On K.O.] (negated); Q34: a Character made "cannot be K.O.\'d by effects" stays; Q35: effects it already gave stay; Q36: it can still be targeted; Q37: it is not a Character with no base effect',
    'as OP09-093: "that Character" is the Character chosen for the negation (bound); with none chosen nothing is K.O.\'d; current power is read when the K.O. is checked',
  ],
};
