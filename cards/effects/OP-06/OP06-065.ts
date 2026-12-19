import type { CardScript } from '../../src/dsl.ts';

/** OP06-065 Vinsmoke Niji. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const OP06_065: CardScript = {
  cardId: 'OP06-065',
  textHash: '1479d9dfa9382a',
  verified: {
    source:
      'cards/overrides/OP06-065.json (official card list / Limitless page cross-check, card text in cards/data)',
    date: '2026-12-18',
  },
  abilities: [
    {
      id: 'on-play',
      label:
        "If you have DON!! equal or fewer than your opponent's, choose: K.O. up to 1 of your opponent's Characters with a cost of 2 or less, or return up to 1 with a cost of 4 or less to the owner's hand",
      kind: 'auto',
      when: ['onPlay'],
      effect: [
        {
          if: {
            cmp: [
              {
                donOnField: 'you',
              },
              '<=',
              {
                donOnField: 'opponent',
              },
            ],
          },
          then: [
            {
              chooseOne: [
                [
                  {
                    do: {
                      ko: {
                        from: 'characters',
                        owner: 'opponent',
                        filter: {
                          cost: {
                            lte: 2,
                          },
                        },
                        pick: {
                          upTo: 1,
                        },
                      },
                    },
                  },
                ],
                [
                  {
                    do: {
                      move: {
                        what: {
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
                        to: {
                          zone: 'hand',
                        },
                      },
                    },
                  },
                ],
              ],
              labels: [
                "K.O. up to 1 of your opponent's Characters with a cost of 2 or less",
                "Return up to 1 of your opponent's Characters with a cost of 4 or less to the owner's hand",
              ],
            },
          ],
        },
      ],
    },
  ],
  rulings: ['QA-OP06 Q30: the return to hand may take a Character with a cost of 2 or less'],
};
