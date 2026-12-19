import type { CardScript } from '../../src/dsl.ts';

/** ST13-002 Portgas.D.Ace. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const ST13_002: CardScript = {
  cardId: 'ST13-002',
  textHash: '0625eb440058be',
  verified: {
    source: 'cards/overrides/ST13-002.json (card text in cards/data)',
    date: '2026-12-18',
  },
  abilities: [
    {
      id: 'activate',
      label:
        '[DON!! x2] [Once Per Turn] Look at 5 cards from the top of your deck and add up to 1 Character card with a cost of 5 to the top of your Life cards face-up; place the rest at the bottom of your deck in any order',
      kind: 'activate',
      when: 'activateMain',
      oncePerTurn: true,
      conditions: [{ donGiven: 2 }],
      effect: [
        {
          do: {
            lookAtTop: {
              n: 5,
              take: [
                {
                  pick: { upTo: 1 },
                  filter: { all: [{ category: ['Character'] }, { cost: { eq: 5 } }] },
                  to: 'lifeTop',
                  faceUp: true,
                },
              ],
              rest: 'bottomAnyOrder',
            },
          },
        },
      ],
    },
    {
      id: 'end-of-turn',
      label: 'Trash all your face-up Life cards',
      kind: 'auto',
      when: ['endOfYourTurn'],
      effect: [{ do: { trashLife: { faceUp: 'all' } } }],
    },
  ],
  rulings: [
    'QA-ST13 Q2: the [End of Your Turn] trashes every face-up Life card, those placed face-up by other effects included (ST-10-14 wave G6)',
    'reading: the card added face-up is public; "up to 1" may take none; the trash is not damage, no [Trigger] (ST-10-14 wave G5, G6)',
  ],
};
