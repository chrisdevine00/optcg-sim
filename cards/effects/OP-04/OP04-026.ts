import type { CardScript } from '../../src/dsl.ts';

/** OP04-026 Senor Pink. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const OP04_026: CardScript = {
  cardId: 'OP04-026',
  textHash: '08a201137fa8b6',
  verified: {
    source:
      'cards/overrides/OP04-026.json (official card list cross-check, card text in cards/data)',
    date: '2026-12-18',
  },
  abilities: [
    {
      id: 'when-attacking',
      label:
        "(1): if your Leader has the {Donquixote Pirates} type, rest up to 1 of your opponent's Characters with a cost of 4 or less; then set up to 1 of your DON!! cards as active at the end of this turn",
      kind: 'auto',
      when: ['whenAttacking'],
      cost: [
        {
          restDon: 1,
        },
      ],
      effect: [
        {
          if: {
            leader: {
              type: 'Donquixote Pirates',
            },
          },
          then: [
            {
              do: {
                rest: {
                  from: 'characters',
                  owner: 'opponent',
                  filter: {
                    cost: {
                      lte: 4,
                    },
                  },
                  pick: {
                    upTo: 1,
                  },
                },
              },
            },
            {
              delayed: {
                at: 'endOfThisTurn',
              },
              do: [
                {
                  do: {
                    setActive: {
                      from: 'donCostArea',
                      owner: 'you',
                      pick: {
                        upTo: 1,
                      },
                    },
                  },
                },
              ],
            },
          ],
        },
      ],
    },
  ],
  rulings: [
    'QA-OP04 Q18: the end-of-turn DON!! set survives this Character leaving the field',
    'Reading R10: the "Then, set up to 1 of your DON!! ... at the end of this turn" is inside the Leader condition (as QA-OP04 Q23 rules for Machvise)',
  ],
};
