import type { CardScript } from '../../src/dsl.ts';

/** OP02-110 Hina. Scripted from the verified text in cards/data (docs/research/OP-02-scripting-g5.md). */
export const OP02_110: CardScript = {
  cardId: 'OP02-110',
  textHash: '16982799ab2b91',
  verified: {
    source:
      'cards/overrides/OP02-110.json (official OP-02 card list and Limitless OP-02 text page, card text in cards/data)',
    date: '2026-12-19',
  },
  keywords: ['Blocker'],
  abilities: [
    {
      id: 'on-block',
      label:
        "[On Block] Select up to 1 of your opponent's Characters with a cost of 6 or less: it cannot attack during this turn",
      kind: 'auto',
      when: ['onBlock'],
      effect: [
        {
          do: {
            restrict: {
              target: {
                from: 'characters',
                owner: 'opponent',
                filter: { cost: { lte: 6 } },
                pick: { upTo: 1 },
              },
              what: 'cannotAttack',
              duration: 'thisTurn',
            },
          },
        },
      ],
    },
  ],
  rulings: [
    'QA-OP02 Q74: a [Rush] Character chosen cannot attack',
    'Q75: a rested Character chosen still cannot attack after it is set active',
    'Q76: the attack already declared goes on',
  ],
};
