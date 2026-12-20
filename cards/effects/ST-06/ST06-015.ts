import type { CardScript } from '../../src/dsl.ts';

/** ST06-015 Great Eruption. Scripted from the verified text in cards/data (docs/research/ST-01-09-scripting-g4.md). */
export const ST06_015: CardScript = {
  cardId: 'ST06-015',
  textHash: '0e5cb62f14f67a',
  verified: {
    source:
      'cards/overrides/ST06-015.json (official card list, series 569006, read 2026-12-19; card text in cards/data)',
    date: '2026-12-19',
  },
  abilities: [
    {
      id: 'main',
      label:
        "[Main] Draw 1 card. Then, give up to 1 of your opponent's Characters -2 cost during this turn",
      kind: 'activate',
      when: 'main',
      effect: [
        { do: { draw: 1 } },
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
    {
      id: 'trigger',
      label: '[Trigger] Your opponent chooses 1 card from their hand and trashes it',
      kind: 'trigger',
      effect: [
        {
          do: {
            trashFromHand: {
              from: 'hand',
              owner: 'opponent',
              chooser: 'opponent',
              pick: { exactly: 1 },
            },
          },
        },
      ],
    },
  ],
  rulings: [
    'QA-ST06 Q6: the -2 cost target is chosen after the draw',
    'QA-ST06 Q5: the [Trigger] may be activated against an empty hand; nothing happens',
  ],
};
