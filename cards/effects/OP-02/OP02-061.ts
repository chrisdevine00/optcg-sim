import type { CardScript } from '../../src/dsl.ts';

/** OP02-061 Morley. Scripted from the verified text in cards/data (docs/research/OP-02-scripting-g3.md). */
export const OP02_061: CardScript = {
  cardId: 'OP02-061',
  textHash: '0130ef8a53484d',
  verified: {
    source:
      'cards/overrides/OP02-061.json (Limitless OP-02 text page, cross-check; card text in cards/data)',
    date: '2026-12-19',
  },
  abilities: [
    {
      id: 'when-attacking',
      kind: 'auto',
      when: ['whenAttacking'],
      label:
        'If you have 1 or less cards in your hand, your opponent cannot activate the [Blocker] of any Character with a cost of 5 or less during this battle',
      effect: [
        {
          if: { cmp: [{ hand: 'you' }, '<=', 1] },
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
};
