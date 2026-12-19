import type { CardScript } from '../../src/dsl.ts';

/** OP05-032 Pica. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const OP05_032: CardScript = {
  cardId: 'OP05-032',
  textHash: '1aec1852c4404c',
  verified: {
    source: 'cards/overrides/OP05-032.json (official card list, cross-checked 2026-12-18)',
    date: '2026-12-18',
  },
  abilities: [
    {
      id: 'end-turn',
      label: 'End of your turn, rest 1 DON!!: set this Character as active',
      kind: 'auto',
      when: ['endOfYourTurn'],
      cost: [
        {
          restDon: 1,
        },
      ],
      effect: [
        {
          do: {
            setActive: {
              from: 'self',
              owner: 'you',
            },
          },
        },
      ],
    },
    {
      id: 'shield',
      label:
        "Once per turn, if this Character would be K.O.'d, you may rest up to 1 of your Characters with a cost of 3 or more other than [Pica] instead",
      kind: 'replacement',
      oncePerTurn: true,
      replaces: {
        ko: {
          from: 'characters',
          owner: 'you',
          filter: {
            isSelf: true,
          },
        },
      },
      optional: true,
      instead: [
        {
          rest: {
            from: 'characters',
            owner: 'you',
            filter: {
              all: [
                {
                  cost: {
                    gte: 3,
                  },
                },
                {
                  not: {
                    name: 'Pica',
                  },
                },
                {
                  state: 'active',
                },
              ],
            },
            pick: {
              exactly: 1,
            },
          },
        },
      ],
    },
  ],
  rulings: [
    "QA-OP05 Q17: a Character K.O.'d at the same time as Pica may be the one rested",
    'reading R2 (audit): the replacement is offered only when an active Character with a cost of 3 or more other than [Pica] can be rested; exactly 1 is rested',
  ],
};
