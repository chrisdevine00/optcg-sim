import type { CardScript } from '../../src/dsl.ts';

/** OP04-002. Scripted from the verified text in cards/data (docs/research/OP-04-scripting-g1.md). */
export const OP04_002: CardScript = {
  cardId: 'OP04-002',
  textHash: '118c4999229d43',
  verified: {
    source: 'cards/overrides/OP04-002.json (official OP-04 card list, card text in cards/data)',
    date: '2026-12-19',
  },
  abilities: [
    {
      id: 'activate',
      label:
        'You may rest this Character and give your 1 active Leader -5000 power: look at 5, add up to 1 {Alabasta} card, rest to the bottom',
      kind: 'activate',
      when: 'activateMain',
      cost: [
        { restSelf: true },
        {
          power: {
            target: {
              from: 'leader',
              owner: 'you',
              filter: { state: 'active' },
              pick: { exactly: 1 },
            },
            amount: -5000,
            duration: 'thisTurn',
          },
        },
      ],
      effect: [
        {
          do: {
            lookAtTop: {
              n: 5,
              take: [{ pick: { upTo: 1 }, filter: { type: 'Alabasta' }, reveal: true, to: 'hand' }],
              rest: 'bottomAnyOrder',
            },
          },
        },
      ],
    },
  ],
  rulings: ['QA-OP04 Q1: payable with a Leader at 0 power (it goes to -5000)'],
};
