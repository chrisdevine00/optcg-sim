import type { CardScript } from '../../src/dsl.ts';

/** OP01-041 Kouzuki Momonosuke. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const OP01_041: CardScript = {
  cardId: 'OP01-041',
  textHash: '1d2200094661ac',
  verified: {
    source: 'cards/overrides/OP01-041.json (Limitless cross-check, card text in cards/data)',
    date: '2026-12-19',
  },
  abilities: [
    {
      id: 'activate',
      label:
        '[Activate: Main] (1) You may rest this Character: look at 5; reveal up to 1 {Land of Wano} card and add it to your hand; place the rest at the bottom in any order',
      kind: 'activate',
      when: 'activateMain',
      cost: [{ restDon: 1 }, { restSelf: true }],
      effect: [
        {
          do: {
            lookAtTop: {
              n: 5,
              take: [
                { pick: { upTo: 1 }, filter: { type: 'Land of Wano' }, reveal: true, to: 'hand' },
              ],
              rest: 'bottomAnyOrder',
            },
          },
        },
      ],
    },
  ],
  rulings: [
    'QA-OP01 Q27: any color of {Land of Wano} card (any category)',
    'QA-OP01 Q28: nothing taken: all 5 go to the bottom',
    'QA-OP01 Q29: playable with another Leader (no Leader condition on this card); the [Activate: Main] needs 1 active DON!! and Momonosuke active',
  ],
};
