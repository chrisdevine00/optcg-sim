import type { CardScript } from '../../src/dsl.ts';

/** OP02-121 Kuzan. Scripted from the verified text in cards/data (docs/research/OP-02-scripting-g5.md). */
export const OP02_121: CardScript = {
  cardId: 'OP02-121',
  textHash: '1f132546981bd9',
  verified: {
    source:
      'cards/overrides/OP02-121.json (official OP-02 card list and Limitless OP-02 text page, card text in cards/data)',
    date: '2026-12-19',
  },
  abilities: [
    {
      id: 'cost-down',
      label: "[Your Turn] Give all of your opponent's Characters -5 cost",
      kind: 'permanent',
      conditions: [{ yourTurn: true }],
      apply: [{ cost: { target: { from: 'characters', owner: 'opponent' }, amount: -5 } }],
    },
    {
      id: 'on-play',
      label: "[On Play] K.O. up to 1 of your opponent's Characters with a cost of 0",
      kind: 'auto',
      when: ['onPlay'],
      effect: [
        {
          do: {
            ko: {
              from: 'characters',
              owner: 'opponent',
              filter: { cost: { eq: 0 } },
              pick: { upTo: 1 },
            },
          },
        },
      ],
    },
  ],
  rulings: [
    'QA-OP02 Q81: field Characters only, not the hand or trash',
    'Q82: the modifiers sum before the floor, so when Kuzan leaves the cost is 4',
    'Q83: a Character whose cost was made 0 by its own -5 can be chosen',
  ],
};
