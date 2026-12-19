import type { CardScript } from '../../src/dsl.ts';

/** OP05-034 Baby 5. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const OP05_034: CardScript = {
  cardId: 'OP05-034',
  textHash: '134a21d08b5ca7',
  verified: {
    source: 'cards/overrides/OP05-034.json (card text in cards/data)',
    date: '2026-11-24',
  },
  abilities: [
    {
      id: 'main',
      label:
        'Rest 1 DON!! and this Character: look at 5, reveal up to 1 {Donquixote Pirates} card and add it to your hand; place the rest at the bottom',
      kind: 'activate',
      when: 'activateMain',
      cost: [
        {
          restDon: 1,
        },
        {
          restSelf: true,
        },
      ],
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
  ],
};
