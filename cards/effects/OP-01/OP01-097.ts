import type { CardScript } from '../../src/dsl.ts';

/** OP01-097 Queen. Scripted from the verified text in cards/data (docs/research/OP-01-scripting-g5.md). */
export const OP01_097: CardScript = {
  cardId: 'OP01-097',
  textHash: '0c14effc84cf36',
  verified: {
    source:
      'cards/overrides/OP01-097.json (Limitless OP-01 text page, official card list, card text in cards/data)',
    date: '2026-12-19',
  },
  abilities: [
    {
      id: 'on-play',
      label:
        "DON!! -1: this Character gains [Rush] this turn; give up to 1 of your opponent's Characters -2000 power",
      kind: 'auto',
      when: ['onPlay'],
      cost: [{ donMinus: 1 }],
      effect: [
        {
          do: {
            grant: {
              target: { from: 'self', owner: 'you' },
              keyword: 'Rush',
              duration: 'thisTurn',
            },
          },
        },
        {
          do: {
            power: {
              target: { from: 'characters', owner: 'opponent', pick: { upTo: 1 } },
              amount: -2000,
              duration: 'thisTurn',
            },
          },
        },
      ],
    },
  ],
  rulings: [
    'reading: DON!! -1 is the cost; the Rush and the -2000 are one effect, so with the cost unpaid neither happens; the -2000 pick is "up to 1" and Characters only',
  ],
};
