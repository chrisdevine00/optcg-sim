import type { CardScript } from '../../src/dsl.ts';

/** OP02-092 Impel Down. Scripted from the verified text in cards/data (docs/research/OP-02-scripting-g4.md). */
export const OP02_092: CardScript = {
  cardId: 'OP02-092',
  textHash: '133eb9fa346dda',
  verified: {
    source:
      'cards/overrides/OP02-092.json (Limitless OP-02 text page, cross-check; card text in cards/data)',
    date: '2026-12-19',
  },
  abilities: [
    {
      id: 'activate',
      kind: 'activate',
      when: 'activateMain',
      label:
        'You may trash 1 card from your hand and rest this Stage: look at 3, add up to 1 {Impel Down} card to your hand, rest to the bottom',
      cost: [{ trash: { from: 'hand', owner: 'you', pick: { exactly: 1 } } }, { restSelf: true }],
      effect: [
        {
          do: {
            lookAtTop: {
              n: 3,
              take: [
                {
                  pick: { upTo: 1 },
                  filter: { type: 'Impel Down' },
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
