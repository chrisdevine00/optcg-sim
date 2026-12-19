import type { CardScript } from '../../src/dsl.ts';

/** OP04-036 Donquixote Family. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const OP04_036: CardScript = {
  cardId: 'OP04-036',
  textHash: '06b7af8997289d',
  verified: {
    source:
      'cards/overrides/OP04-036.json (official card list cross-check, card text in cards/data)',
    date: '2026-12-18',
  },
  abilities: [
    {
      id: 'counter',
      label:
        'Look at 5 cards from the top of your deck; reveal up to 1 {Donquixote Pirates} type card and add it to your hand; place the rest at the bottom in any order',
      kind: 'activate',
      when: 'counter',
      effect: [
        {
          do: {
            lookAtTop: {
              n: 5,
              take: [
                {
                  pick: {
                    upTo: 1,
                  },
                  filter: {
                    type: 'Donquixote Pirates',
                  },
                  reveal: true,
                  to: 'hand',
                },
              ],
              rest: 'bottomAnyOrder',
            },
          },
        },
      ],
    },
    {
      id: 'trigger',
      label: "Activate this card's [Counter] effect",
      kind: 'trigger',
      effect: [
        {
          do: {
            activate: {
              ability: 'counter',
              of: 'self',
            },
          },
        },
      ],
    },
  ],
  rulings: [
    'QA-OP04 Q28: it cannot be activated from the hand in the Main Phase (a [Counter] timing only)',
  ],
};
