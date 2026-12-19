import type { CardScript } from '../../src/dsl.ts';

/** OP01-031 Kouzuki Oden. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const OP01_031: CardScript = {
  cardId: 'OP01-031',
  textHash: '1bd0de174391ab',
  verified: {
    source: 'cards/overrides/OP01-031.json (Limitless OP-01 text page, card text in cards/data)',
    date: '2026-12-18',
  },
  abilities: [
    {
      id: 'activate',
      label: 'Trash 1 {Land of Wano} card from your hand: set up to 2 DON!! as active',
      kind: 'activate',
      when: 'activateMain',
      oncePerTurn: true,
      cost: [
        {
          trash: {
            from: 'hand',
            owner: 'you',
            filter: { type: 'Land of Wano' },
            pick: { exactly: 1 },
          },
        },
      ],
      effect: [{ do: { setActive: { from: 'donCostArea', owner: 'you', pick: { upTo: 2 } } } }],
    },
  ],
};
