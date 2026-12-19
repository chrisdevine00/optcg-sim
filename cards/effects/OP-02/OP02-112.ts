import type { CardScript } from '../../src/dsl.ts';

/** OP02-112 Bell-mère. Scripted from the verified text in cards/data (docs/research/OP-02-scripting-g5.md). */
export const OP02_112: CardScript = {
  cardId: 'OP02-112',
  textHash: '1790c5324d1da8',
  verified: {
    source:
      'cards/overrides/OP02-112.json (official OP-02 card list and Limitless OP-02 text page, card text in cards/data)',
    date: '2026-12-19',
  },
  abilities: [
    {
      id: 'activate',
      label:
        "You may rest this Character: give up to 1 of your opponent's Characters -1 cost during this turn, then up to 1 of your Leader or Character cards gains +1000 power during this turn",
      kind: 'activate',
      when: 'activateMain',
      cost: [{ restSelf: true }],
      effect: [
        {
          do: {
            cost: {
              target: { from: 'characters', owner: 'opponent', pick: { upTo: 1 } },
              amount: -1,
              duration: 'thisTurn',
            },
          },
        },
        {
          do: {
            power: {
              target: { from: ['leader', 'characters'], owner: 'you', pick: { upTo: 1 } },
              amount: 1000,
              duration: 'thisTurn',
            },
          },
        },
      ],
    },
  ],
  rulings: [
    'QA-OP02 Q77: the +1000 is given even if your opponent has no Characters (the -1 cost finds nobody)',
  ],
};
