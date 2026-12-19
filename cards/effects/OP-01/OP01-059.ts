import type { CardScript } from '../../src/dsl.ts';

/** OP01-059 BE-BENG!!. Scripted from the verified text in cards/data (docs/research/OP-01-scripting-g3.md). */
export const OP01_059: CardScript = {
  cardId: 'OP01-059',
  textHash: '16a6c60c198ce1',
  verified: {
    source: 'cards/overrides/OP01-059.json (Limitless cross-check, card text in cards/data)',
    date: '2026-12-19',
  },
  abilities: [
    {
      id: 'main',
      label:
        '[Main] You may trash 1 {Land of Wano} card from your hand: set up to 1 of your {Land of Wano} Character cards with a cost of 3 or less as active',
      kind: 'activate',
      when: 'main',
      costOptional: true,
      cost: [
        {
          trash: {
            from: 'hand',
            owner: 'you',
            filter: { type: 'Land of Wano' },
            pick: { exactly: 1 },
          },
        },
      ],
      effect: [
        {
          do: {
            setActive: {
              from: 'characters',
              owner: 'you',
              filter: { all: [{ type: 'Land of Wano' }, { cost: { lte: 3 } }] },
              pick: { upTo: 1 },
            },
          },
        },
      ],
    },
  ],
  rulings: [
    'QA-OP01 Q42: the Character set active may attack again',
    'reading: the {Land of Wano} card trashed may be a Character, an Event or any category',
  ],
};
