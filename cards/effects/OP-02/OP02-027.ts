import type { CardScript } from '../../src/dsl.ts';

/** OP02-027 Inuarashi. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const OP02_027: CardScript = {
  cardId: 'OP02-027',
  textHash: '0293160ad774a3',
  verified: {
    source: 'cards/overrides/OP02-027.json (Limitless OP-02 text page, card text in cards/data)',
    date: '2026-12-18',
  },
  abilities: [
    {
      id: 'protect',
      kind: 'permanent',
      label:
        "If all of your DON!! cards are rested, this Character cannot be removed from the field by your opponent's effects",
      conditions: [
        {
          all: [
            {
              cmp: [
                {
                  donOnField: 'you',
                  state: 'active',
                },
                '=',
                0,
              ],
            },
            {
              cmp: [
                {
                  donGiven: 'you',
                },
                '=',
                0,
              ],
            },
          ],
        },
      ],
      apply: [
        {
          restrict: {
            target: {
              from: 'self',
              owner: 'you',
            },
            what: 'cannotBeRemovedByOpponentEffects',
          },
        },
      ],
    },
  ],
  rulings: [
    "QA-OP02 Q26: protects from K.O., return to hand, to deck, to trash by the opponent's effects; Q27: a DON!! card given to a card is not rested, so it breaks the condition",
    'reading (R8): with no DON!! on the field at all the condition holds',
  ],
};
