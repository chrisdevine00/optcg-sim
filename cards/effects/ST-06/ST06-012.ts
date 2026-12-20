import type { CardScript } from '../../src/dsl.ts';

/** ST06-012 Monkey.D.Garp. Scripted from the verified text in cards/data (docs/research/ST-01-09-scripting-g4.md). */
export const ST06_012: CardScript = {
  cardId: 'ST06-012',
  textHash: '1da66b96714376',
  verified: {
    source:
      'cards/overrides/ST06-012.json (official card list, series 569006, read 2026-12-19; card text in cards/data)',
    date: '2026-12-19',
  },
  abilities: [
    {
      id: 'activate',
      label:
        "[Activate: Main] You may trash 1 card from your hand and rest this Character: K.O. up to 1 of your opponent's Characters with a cost of 4 or less",
      kind: 'activate',
      when: 'activateMain',
      cost: [{ trash: { from: 'hand', owner: 'you', pick: { exactly: 1 } } }, { restSelf: true }],
      effect: [
        {
          do: {
            ko: {
              from: 'characters',
              owner: 'opponent',
              filter: { cost: { lte: 4 } },
              pick: { upTo: 1 },
            },
          },
        },
      ],
    },
  ],
  rulings: [
    'QA-ST06 Q4: both costs are paid or the ability is not activated (an active Garp and a card in hand are needed)',
  ],
};
