import type { CardScript } from '../../src/dsl.ts';

/** OP02-102 Smoker. Scripted from the verified text in cards/data (docs/research/OP-02-scripting-g5.md). */
export const OP02_102: CardScript = {
  cardId: 'OP02-102',
  textHash: '1a72ab41213928',
  verified: {
    source:
      'cards/overrides/OP02-102.json (official OP-02 card list and Limitless OP-02 text page, card text in cards/data)',
    date: '2026-12-19',
  },
  abilities: [
    {
      id: 'ko-guard',
      label: "This Character cannot be K.O.'d by effects",
      kind: 'permanent',
      apply: [
        {
          restrict: {
            target: { from: 'self', owner: 'you' },
            what: { cannotBeKOd: { cause: 'effect' } },
          },
        },
      ],
    },
    {
      id: 'when-attacking',
      label:
        'If there is a Character with a cost of 0, this Character gains +2000 power during this battle',
      kind: 'auto',
      when: ['whenAttacking'],
      effect: [
        {
          if: { exists: { from: 'characters', owner: 'any', filter: { cost: { eq: 0 } } } },
          then: [
            {
              do: {
                power: { target: { from: 'self', owner: 'you' }, amount: 2000, duration: 'battle' },
              },
            },
          ],
        },
      ],
    },
  ],
  rulings: [
    'QA-OP02 Q73: the +2000 is given once however many Characters have a cost of 0',
    'colon-less "If": an effect if over either side\'s Characters',
  ],
};
