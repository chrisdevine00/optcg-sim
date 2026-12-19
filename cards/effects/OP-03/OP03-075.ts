import type { CardScript } from '../../src/dsl.ts';

/** OP03-075 Galley-La Company. Scripted from the verified text in cards/data (docs/research/OP-03-scripting-g4.md). */
export const OP03_075: CardScript = {
  cardId: 'OP03-075',
  textHash: '1c08c496d9ab63',
  verified: {
    source: 'cards/overrides/OP03-075.json (official OP-03 card list, card text in cards/data)',
    date: '2026-12-19',
  },
  abilities: [
    {
      id: 'activate',
      label:
        '[Activate: Main] You may rest this Stage: If your Leader is [Iceburg], add up to 1 DON!! card from your DON!! deck and rest it',
      kind: 'activate',
      when: 'activateMain',
      cost: [
        {
          restSelf: true,
        },
      ],
      effect: [
        {
          if: {
            leader: {
              name: 'Iceburg',
            },
          },
          then: [
            {
              do: {
                addDon: [
                  {
                    n: 1,
                    state: 'rested',
                    upTo: true,
                  },
                ],
              },
            },
          ],
        },
      ],
    },
  ],
  rulings: [
    'reading: the Leader check follows the cost colon, so it is an effect condition (DECISIONS 2026-11-24, as OP07-074): with another Leader the Stage is rested and nothing is added',
    'reading: [Iceburg] is the Leader\'s exact name; the DON!! card is added rested, "up to 1" with a full DON!! deck adds none',
  ],
};
