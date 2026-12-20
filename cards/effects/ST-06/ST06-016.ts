import type { CardScript } from '../../src/dsl.ts';

/** ST06-016 White Out. Scripted from the verified text in cards/data (docs/research/ST-01-09-scripting-g4.md). */
export const ST06_016: CardScript = {
  cardId: 'ST06-016',
  textHash: '161011de32ae8e',
  verified: {
    source:
      'cards/overrides/ST06-016.json (official card list, series 569006, read 2026-12-19; card text in cards/data)',
    date: '2026-12-19',
  },
  abilities: [
    {
      id: 'counter',
      label:
        '[Counter] Up to 1 of your Leader or Character cards gains +2000 power during this battle',
      kind: 'activate',
      when: 'counter',
      effect: [
        {
          do: {
            power: {
              target: { from: ['leader', 'characters'], owner: 'you', pick: { upTo: 1 } },
              amount: 2000,
              duration: 'battle',
            },
          },
        },
      ],
    },
    {
      id: 'trigger',
      label: "[Trigger] Draw 1 card and none of your Characters can be K.O.'d during this turn",
      kind: 'trigger',
      effect: [
        { do: { draw: 1 } },
        {
          do: {
            restrict: {
              target: { from: 'characters', owner: 'you' },
              what: 'cannotBeKOd',
              duration: 'thisTurn',
            },
          },
        },
      ],
    },
  ],
  rulings: [
    'QA-ST06 Q7: only the Characters on the field when the [Trigger] resolves are protected, not those played later',
  ],
};
