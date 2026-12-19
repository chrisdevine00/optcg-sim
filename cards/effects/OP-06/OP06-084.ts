import type { CardScript } from '../../src/dsl.ts';

/** OP06-084 Jigoro of the Wind. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const OP06_084: CardScript = {
  cardId: 'OP06-084',
  textHash: '06eb292132d024',
  verified: {
    source:
      'cards/overrides/OP06-084.json (official card list / Limitless page cross-check, card text in cards/data)',
    date: '2026-12-18',
  },
  abilities: [
    {
      id: 'on-ko',
      label: '[On K.O.] Up to 1 of your Leader or Character cards gains +1000 power this turn',
      kind: 'auto',
      when: ['onKO'],
      effect: [
        {
          do: {
            power: {
              target: {
                from: ['leader', 'characters'],
                owner: 'you',
                pick: {
                  upTo: 1,
                },
              },
              amount: 1000,
              duration: 'thisTurn',
            },
          },
        },
      ],
    },
  ],
};
