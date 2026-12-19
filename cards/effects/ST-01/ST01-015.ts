import type { CardScript } from '../../src/dsl.ts';

/** ST01-015 Gum-Gum Jet Pistol. Scripted from the verified text in cards/data (docs/research/ST-01-09-scripting-g1.md). */
export const ST01_015: CardScript = {
  cardId: 'ST01-015',
  textHash: '09738cab93fdec',
  verified: {
    source:
      'cards/overrides/ST01-015.json (official card list cross-check, card text in cards/data)',
    date: '2026-12-18',
  },
  abilities: [
    {
      id: 'main',
      label: "[Main] K.O. up to 1 of your opponent's Characters with 6000 power or less",
      kind: 'activate',
      when: 'main',
      effect: [
        {
          do: {
            ko: {
              from: 'characters',
              owner: 'opponent',
              filter: { power: { lte: 6000 } },
              pick: { upTo: 1 },
            },
          },
        },
      ],
    },
    {
      id: 'trigger',
      label: "[Trigger] Activate this card's [Main] effect",
      kind: 'trigger',
      effect: [{ do: { activate: { ability: 'main', of: 'self' } } }],
    },
  ],
  rulings: ['QA-ST1-4 Q11: the 6000 is current power'],
};
