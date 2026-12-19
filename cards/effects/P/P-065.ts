import type { CardScript } from '../../src/dsl.ts';

/** P-065 Tony Tony.Chopper. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const P_065: CardScript = {
  cardId: 'P-065',
  textHash: '15b41494b38844',
  verified: {
    source: 'cards/overrides/P-065.json (card text in cards/data)',
    date: '2026-12-19',
  },
  abilities: [
    {
      id: 'when-attacking',
      label:
        'If your opponent has a Character with a cost of 0, this Character gains +2000 power until the start of your next turn',
      kind: 'auto',
      when: ['whenAttacking'],
      effect: [
        {
          if: {
            exists: {
              from: 'characters',
              owner: 'opponent',
              filter: {
                cost: {
                  eq: 0,
                },
              },
            },
          },
          then: [
            {
              do: {
                power: {
                  target: {
                    from: 'self',
                    owner: 'you',
                  },
                  amount: 2000,
                  duration: 'untilStartOfYourNextTurn',
                },
              },
            },
          ],
        },
      ],
    },
  ],
  rulings: [
    'reading (QA-EB01 Q17, same wording): the condition is read once, when the effect resolves; the +2000 stays when it ends',
  ],
};
