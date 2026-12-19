import type { CardScript } from '../../src/dsl.ts';

/** OP03-020 Striker. Scripted from the verified text in cards/data (docs/research/OP-03-scripting-g2.md). */
export const OP03_020: CardScript = {
  cardId: 'OP03-020',
  textHash: '1692417b624ff6',
  verified: {
    source: 'cards/overrides/OP03-020.json (official OP-03 card list, card text in cards/data)',
    date: '2026-12-19',
  },
  abilities: [
    {
      id: 'search',
      label:
        '[Activate: Main] (2) You may rest this Stage: If your Leader is [Portgas.D.Ace], look at 5 cards from the top of your deck; reveal up to 1 Event and add it to your hand; place the rest at the bottom in any order',
      kind: 'activate',
      when: 'activateMain',
      cost: [{ restDon: 2 }, { restSelf: true }],
      effect: [
        {
          if: { leader: { name: 'Portgas.D.Ace' } },
          then: [
            {
              do: {
                lookAtTop: {
                  n: 5,
                  take: [
                    {
                      pick: { upTo: 1 },
                      filter: { category: ['Event'] },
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
    },
  ],
  rulings: [
    'reading: the "If your Leader is [Portgas.D.Ace]" is after the cost colon, so an effect condition: with another Leader the 2 DON!! and the Stage are rested and nothing happens (DECISIONS 2026-11-24, B3A-R1)',
    'reading: the search may take nothing; the rest go to the bottom in an order the owner chooses',
  ],
};
