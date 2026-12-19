import type { CardScript } from '../../src/dsl.ts';

/** OP01-116 Artificial Devil Fruit SMILE. Scripted from the verified text in cards/data (docs/research/OP-01-scripting-g5.md). */
export const OP01_116: CardScript = {
  cardId: 'OP01-116',
  textHash: '1209d87676cdd8',
  verified: {
    source:
      'cards/overrides/OP01-116.json (Limitless OP-01 text page, official card list, card text in cards/data)',
    date: '2026-12-19',
  },
  abilities: [
    {
      id: 'main',
      label:
        'Look at 5 cards; play up to 1 {SMILE} Character with a cost of 3 or less; place the rest at the bottom of your deck in any order',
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
                  filter: {
                    all: [{ category: ['Character'] }, { type: 'SMILE' }, { cost: { lte: 3 } }],
                  },
                  to: 'play',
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
      label: "Activate this card's [Main] effect",
      kind: 'trigger',
      effect: [{ do: { activate: { ability: 'main', of: 'self' } } }],
    },
  ],
  rulings: [
    'QA-OP01 Q95: with no Character that can be played, all 5 cards go to the bottom of the deck in any order',
    'QA-OP01 Q96: a Character played by the [Trigger] has its [On Play] activate',
  ],
};
