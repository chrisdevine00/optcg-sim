import type { CardScript } from '../../src/dsl.ts';

/** OP02-048 Land of Wano. Scripted from the verified text in cards/data (docs/research/OP-02-scripting-g3.md). */
export const OP02_048: CardScript = {
  cardId: 'OP02-048',
  textHash: '0b32a3ffabc44f',
  verified: {
    source:
      'cards/overrides/OP02-048.json (Limitless OP-02 text page, cross-check; card text in cards/data)',
    date: '2026-12-19',
  },
  abilities: [
    {
      id: 'activate',
      kind: 'activate',
      when: 'activateMain',
      label:
        '[Activate: Main] You may trash 1 [Land of Wano] type card from your hand and rest this Stage: set up to 1 of your DON!! cards as active',
      cost: [
        {
          trash: {
            from: 'hand',
            owner: 'you',
            filter: { type: 'Land of Wano' },
            pick: { exactly: 1 },
          },
        },
        { restSelf: true },
      ],
      effect: [{ do: { setActive: { from: 'donCostArea', owner: 'you', pick: { upTo: 1 } } } }],
    },
  ],
};
