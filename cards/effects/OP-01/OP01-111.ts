import type { CardScript } from '../../src/dsl.ts';

/** OP01-111 Black Maria. Scripted from the verified text in cards/data (docs/research/OP-01-scripting-g5.md). */
export const OP01_111: CardScript = {
  cardId: 'OP01-111',
  textHash: '1c5255a50208f8',
  verified: {
    source:
      'cards/overrides/OP01-111.json (Limitless OP-01 text page, official card list, card text in cards/data)',
    date: '2026-12-19',
  },
  keywords: ['Blocker'],
  abilities: [
    {
      id: 'on-block',
      label: 'DON!! -1: this Character gains +1000 power during this turn',
      kind: 'auto',
      when: ['onBlock'],
      cost: [{ donMinus: 1 }],
      effect: [
        {
          do: {
            power: { target: { from: 'self', owner: 'you' }, amount: 1000, duration: 'thisTurn' },
          },
        },
      ],
    },
  ],
};
