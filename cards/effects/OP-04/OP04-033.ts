import type { CardScript } from '../../src/dsl.ts';

/** OP04-033 Machvise. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const OP04_033: CardScript = {
  cardId: 'OP04-033',
  textHash: '0f5f605f471b14',
  verified: {
    source:
      'cards/overrides/OP04-033.json (official card list cross-check, card text in cards/data)',
    date: '2026-12-18',
  },
  abilities: [
    {
      id: 'on-play',
      label:
        "If your Leader has the {Donquixote Pirates} type, rest up to 1 of your opponent's Characters with a cost of 5 or less; then set up to 1 of your DON!! cards as active at the end of this turn",
      kind: 'auto',
      when: ['onPlay'],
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
                      lte: 5,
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
    'QA-OP04 Q23: the DON!! part is inside the Leader condition (no DON!! is set with another Leader)',
    'QA-OP04 Q24: the end-of-turn DON!! set survives this Character leaving the field',
  ],
};
