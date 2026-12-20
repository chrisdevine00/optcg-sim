import type { CardScript } from '../../src/dsl.ts';

/** ST06-006 Tashigi. Scripted from the verified text in cards/data (docs/research/ST-01-09-scripting-g4.md). */
export const ST06_006: CardScript = {
  cardId: 'ST06-006',
  textHash: '10446d7c46358d',
  verified: {
    source:
      'cards/overrides/ST06-006.json (official card list, series 569006, read 2026-12-19; card text in cards/data)',
    date: '2026-12-19',
  },
  abilities: [
    {
      id: 'activate',
      label:
        "[Activate: Main] You may rest this Character: give up to 1 of your opponent's Characters -2 cost during this turn",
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
};
