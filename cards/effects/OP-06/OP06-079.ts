import type { CardScript } from '../../src/dsl.ts';

/** OP06-079 Kingdom of GERMA. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const OP06_079: CardScript = {
  cardId: 'OP06-079',
  textHash: '1c98343e035435',
  verified: {
    source:
      'cards/overrides/OP06-079.json (official card list / Limitless page cross-check, card text in cards/data)',
    date: '2026-12-18',
  },
  abilities: [
    {
      id: 'activate',
      label:
        'Trash 1 card from your hand and rest this Stage: look at 3, reveal up to 1 card with a type including "GERMA" and add it to your hand; place the rest at the bottom',
      kind: 'activate',
      when: 'activateMain',
      cost: [
        {
          trash: {
            from: 'hand',
            owner: 'you',
            pick: {
              exactly: 1,
            },
          },
        },
        {
          restSelf: true,
        },
      ],
      effect: [
        {
          do: {
            lookAtTop: {
              n: 3,
              take: [
                {
                  pick: {
                    upTo: 1,
                  },
                  filter: {
                    typeIncludes: 'GERMA',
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
  rulings: [
    'reading: the Stage must be active to pay the rest cost; no Once Per Turn (resting is the limit)',
  ],
};
