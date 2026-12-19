import type { CardScript } from '../../src/dsl.ts';

/** OP02-120 Uta. Scripted from the verified text in cards/data (docs/research/OP-02-scripting-g5.md). */
export const OP02_120: CardScript = {
  cardId: 'OP02-120',
  textHash: '0099fbc3131596',
  verified: {
    source:
      'cards/overrides/OP02-120.json (official OP-02 card list and Limitless OP-02 text page, card text in cards/data)',
    date: '2026-12-19',
  },
  abilities: [
    {
      id: 'on-play',
      label:
        'DON!! -2: your Leader and all of your Characters gain +1000 power until the start of your next turn',
      kind: 'auto',
      when: ['onPlay'],
      cost: [{ donMinus: 2 }],
      effect: [
        {
          do: {
            power: {
              target: { from: ['leader', 'characters'], owner: 'you' },
              amount: 1000,
              duration: 'untilStartOfYourNextTurn',
            },
          },
        },
      ],
    },
  ],
  rulings: [
    'QA-OP02 Q80 (R21): a Character played after this does not gain the +1000; the Leader and the Characters on the field at resolution keep it',
  ],
};
