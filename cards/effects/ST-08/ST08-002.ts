import type { CardScript } from '../../src/dsl.ts';

/** ST08-002 Uta. Scripted from the verified text in cards/data (docs/research/ST-01-09-scripting-g5.md). */
export const ST08_002: CardScript = {
  cardId: 'ST08-002',
  textHash: '06be390b2b07a7',
  verified: {
    source:
      'cards/overrides/ST08-002.json (official card list and Limitless, card text in cards/data)',
    date: '2026-12-19',
  },
  abilities: [
    {
      id: 'guard',
      label: "This Character cannot be K.O.'d in battle by Leaders",
      kind: 'permanent',
      apply: [
        {
          restrict: {
            target: { from: 'self', owner: 'you' },
            what: { cannotBeKOd: { cause: 'battle', by: { category: ['Leader'] } } },
          },
        },
      ],
    },
    {
      id: 'activate',
      label:
        "You may rest this Character: give up to 1 of your opponent's Characters -2 cost during this turn",
      kind: 'activate',
      when: 'activateMain',
      cost: [{ restSelf: true }],
      effect: [
        {
          do: {
            cost: {
              target: { from: 'characters', owner: 'opponent', pick: { upTo: 1 } },
              amount: -2,
              duration: 'thisTurn',
            },
          },
        },
      ],
    },
  ],
  rulings: [
    'reading (as P-054): only a K.O. by battle with a Leader is stopped; effects and Characters still K.O. it',
  ],
};
