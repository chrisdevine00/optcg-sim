import type { CardScript } from '../../src/dsl.ts';

/** OP08-039 Zou. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const OP08_039: CardScript = {
  cardId: 'OP08-039',
  textHash: '0169e43cdb1e14',
  verified: {
    source: 'cards/overrides/OP08-039.json (card text in cards/data)',
    date: '2026-12-18',
  },
  abilities: [
    {
      id: 'activate',
      label:
        'Rest this Stage: if your Leader has the {Minks} type, set up to 1 of your DON!! as active',
      kind: 'activate',
      when: 'activateMain',
      cost: [
        {
          restSelf: true,
        },
      ],
      effect: [
        {
          if: {
            leader: {
              type: 'Minks',
            },
          },
          then: [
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
    {
      id: 'end-of-turn',
      label: '[End of Your Turn] Set up to 1 of your {Minks} Characters as active',
      kind: 'auto',
      when: ['endOfYourTurn'],
      effect: [
        {
          do: {
            setActive: {
              from: 'characters',
              owner: 'you',
              filter: {
                type: 'Minks',
              },
              pick: {
                upTo: 1,
              },
            },
          },
        },
      ],
    },
  ],
  rulings: ['QA-OP08 Q7: the [End of Your Turn] effect has no Leader condition'],
};
