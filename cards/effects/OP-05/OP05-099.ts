import type { CardScript } from '../../src/dsl.ts';

/** OP05-099 Amazon. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const OP05_099: CardScript = {
  cardId: 'OP05-099',
  textHash: '0d8673ba88f4e8',
  verified: {
    source: 'cards/overrides/OP05-099.json (Limitless page, cross-checked 2026-12-18)',
    date: '2026-12-18',
  },
  abilities: [
    {
      id: 'opp-attack',
      label:
        'Rest this: your opponent may trash 1 card from the top of their Life; if not, give up to 1 of their Leader or Characters -2000 power',
      kind: 'auto',
      when: ['onOpponentAttack'],
      cost: [
        {
          restSelf: true,
        },
      ],
      effect: [
        {
          if: {
            cmp: [
              {
                life: 'opponent',
              },
              '>=',
              1,
            ],
          },
          then: [
            {
              chooseOne: [
                [
                  {
                    do: {
                      move: {
                        what: {
                          from: 'lifeTop',
                          owner: 'opponent',
                          pick: {
                            exactly: 1,
                          },
                        },
                        to: {
                          zone: 'trash',
                        },
                      },
                    },
                  },
                ],
                [
                  {
                    do: {
                      power: {
                        target: {
                          from: ['leader', 'characters'],
                          owner: 'opponent',
                          pick: {
                            upTo: 1,
                          },
                        },
                        amount: -2000,
                        duration: 'thisTurn',
                      },
                    },
                  },
                ],
              ],
              chooser: 'opponent',
              labels: [
                'Trash 1 card from the top of your Life cards.',
                'Give up to 1 of your Leader or Character cards -2000 power during this turn.',
              ],
              neutral: [
                "Amazon's opponent trashes 1 card from the top of their Life cards.",
                "Amazon's player gives 1 of their opponent's Leader or Characters -2000 power.",
              ],
            },
          ],
          else: [
            {
              do: {
                power: {
                  target: {
                    from: ['leader', 'characters'],
                    owner: 'opponent',
                    pick: {
                      upTo: 1,
                    },
                  },
                  amount: -2000,
                  duration: 'thisTurn',
                },
              },
            },
          ],
        },
      ],
    },
  ],
};
