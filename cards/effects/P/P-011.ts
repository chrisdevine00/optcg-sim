import type { CardScript } from '../../src/dsl.ts';

/** P-011 Uta. Scripted from the verified text in cards/data (docs/research/ST-01-09-scripting-g6.md). */
export const P_011: CardScript = {
  cardId: 'P-011',
  textHash: '1db19bf4bcbb02',
  verified: {
    source:
      'cards/overrides/P-011.json (official card list, series 569901, read 2026-12-18; card text in cards/data)',
    date: '2026-12-18',
  },
  abilities: [
    {
      id: 'activate',
      kind: 'activate',
      when: 'activateMain',
      oncePerTurn: true,
      label:
        '[Once Per Turn] (1): up to 1 of your Characters with no base effect gains +2000 power during this turn',
      cost: [
        {
          restDon: 1,
        },
      ],
      effect: [
        {
          do: {
            power: {
              target: {
                from: 'characters',
                owner: 'you',
                filter: {
                  hasBaseEffect: false,
                },
                pick: {
                  upTo: 1,
                },
              },
              amount: 2000,
              duration: 'thisTurn',
            },
          },
        },
      ],
    },
  ],
  rulings: [
    'QA-PROMO Q9: a Character whose only text is a [Trigger] is not one with no base effect',
    'QA-PROMO Q10: a [Counter +1000]-only Character counts as no base effect; Q11: a Character powered by another effect still counts; Q12: a negated Character does not become one with no base effect',
  ],
};
