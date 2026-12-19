import type { CardScript } from '../../src/dsl.ts';

/** OP01-030 In Two Years!! At the Sabaody Archipelago!!. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const OP01_030: CardScript = {
  cardId: 'OP01-030',
  textHash: '03ab9e72e8f77a',
  verified: {
    source: 'cards/overrides/OP01-030.json (Limitless cross-check, card text in cards/data)',
    date: '2026-12-19',
  },
  abilities: [
    {
      id: 'main',
      label:
        '[Main] Look at 5; reveal up to 1 {Straw Hat Crew} Character card and add it to your hand; place the rest at the bottom in any order',
      kind: 'activate',
      when: 'main',
      effect: [
        {
          do: {
            lookAtTop: {
              n: 5,
              take: [
                {
                  pick: { upTo: 1 },
                  filter: { all: [{ category: ['Character'] }, { type: 'Straw Hat Crew' }] },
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
      kind: 'trigger',
      effect: [{ do: { activate: { ability: 'main', of: 'self' } } }],
      label: "[Trigger] Activate this card's [Main] effect",
    },
  ],
  rulings: [
    'QA-OP01 Q21: any color of {Straw Hat Crew} Character',
    'QA-OP01 Q22: nothing taken: all 5 go to the bottom in any order',
    'CR 8-4-4-2: a search may take nothing',
  ],
};
