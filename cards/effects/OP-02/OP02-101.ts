import type { CardScript } from '../../src/dsl.ts';

/** OP02-101 Strawberry. Scripted from the verified text in cards/data (docs/research/OP-02-scripting-g5.md). */
export const OP02_101: CardScript = {
  cardId: 'OP02-101',
  textHash: '044e59f0e11fe9',
  verified: {
    source:
      'cards/overrides/OP02-101.json (official OP-02 card list and Limitless OP-02 text page, card text in cards/data)',
    date: '2026-12-19',
  },
  abilities: [
    {
      id: 'when-attacking',
      label:
        'If there is a Character with a cost of 0, your opponent cannot activate the [Blocker] of any Character with a cost of 5 or less during this battle',
      kind: 'auto',
      when: ['whenAttacking'],
      effect: [
        {
          if: { exists: { from: 'characters', owner: 'any', filter: { cost: { eq: 0 } } } },
          then: [
            {
              do: {
                restrict: {
                  target: {
                    from: 'characters',
                    owner: 'opponent',
                    filter: { all: [{ keyword: 'Blocker' }, { cost: { lte: 5 } }] },
                  },
                  what: 'cannotActivateBlocker',
                  duration: 'battle',
                },
              },
            },
          ],
        },
      ],
    },
  ],
  rulings: [
    'R11 (M6b-Q12): the cost bound is read when [When Attacking] resolves; a Character whose cost rises later this battle stays barred',
    'colon-less "If" (DECISIONS 2026-11-24): an effect if, either side\'s Character with a cost of 0',
  ],
};
