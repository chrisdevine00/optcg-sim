import type { CardScript } from '../../src/dsl.ts';

/** OP03-073 Hull Dismantler Slash. Scripted from the verified text in cards/data (docs/research/OP-03-scripting-g4.md). */
export const OP03_073: CardScript = {
  cardId: 'OP03-073',
  textHash: '1ed0cc3387f11f',
  verified: {
    source: 'cards/overrides/OP03-073.json (official OP-03 card list, card text in cards/data)',
    date: '2026-12-19',
  },
  abilities: [
    {
      id: 'main',
      label:
        "[Main] DON!! -1: If your Leader has the {Water Seven} type, K.O. up to 1 of your opponent's Characters with a cost of 2 or less",
      kind: 'activate',
      when: 'main',
      cost: [
        {
          donMinus: 1,
        },
      ],
      effect: [
        {
          if: {
            leader: {
              type: 'Water Seven',
            },
          },
          then: [
            {
              do: {
                ko: {
                  from: 'characters',
                  owner: 'opponent',
                  filter: {
                    cost: {
                      lte: 2,
                    },
                  },
                  pick: {
                    upTo: 1,
                  },
                },
              },
            },
          ],
        },
      ],
    },
    {
      id: 'trigger',
      label: "Activate this card's [Main] effect",
      kind: 'trigger',
      effect: [
        {
          do: {
            activate: {
              ability: 'main',
              of: 'self',
            },
          },
        },
      ],
    },
  ],
  rulings: [
    "reading: the Leader check follows the cost colon, so it is an effect condition (DECISIONS 2026-11-24): with another Leader the DON!! -1 is paid and nothing is K.O.'d",
    'reading: "has the {Water Seven} type" is a type in the Leader\'s list (substring-free exact type, as every {Type} check)',
    'the [Trigger] activates the [Main] with its DON!! -1 cost: with no DON!! to return the cost cannot be paid and nothing happens',
  ],
};
