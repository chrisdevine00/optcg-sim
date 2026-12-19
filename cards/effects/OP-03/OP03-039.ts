import type { CardScript } from '../../src/dsl.ts';

/** OP03-039 One, Two, Jango. Scripted from the verified text in cards/data (docs/research/OP-03-scripting-g2.md). */
export const OP03_039: CardScript = {
  cardId: 'OP03-039',
  textHash: '02f640fa1cc685',
  verified: {
    source: 'cards/overrides/OP03-039.json (official OP-03 card list, card text in cards/data)',
    date: '2026-12-19',
  },
  abilities: [
    {
      id: 'main',
      label:
        "[Main] Rest up to 1 of your opponent's Characters with a cost of 1 or less. Then, up to 1 of your Characters gains +1000 power during this turn",
      kind: 'activate',
      when: 'main',
      effect: [
        {
          do: {
            rest: {
              from: 'characters',
              owner: 'opponent',
              filter: { cost: { lte: 1 } },
              pick: { upTo: 1 },
            },
          },
        },
        {
          do: {
            power: {
              target: { from: 'characters', owner: 'you', pick: { upTo: 1 } },
              amount: 1000,
              duration: 'thisTurn',
            },
          },
        },
      ],
    },
    {
      id: 'trigger',
      label: "[Trigger] Rest up to 1 of your opponent's Characters with a cost of 4 or less",
      kind: 'trigger',
      effect: [
        {
          do: {
            rest: {
              from: 'characters',
              owner: 'opponent',
              filter: { cost: { lte: 4 } },
              pick: { upTo: 1 },
            },
          },
        },
      ],
    },
  ],
  rulings: [
    'reading: "Then" only orders the two steps: the +1000 is given even if no Character was rested; your Characters only (not the Leader), the buff lasts this turn',
  ],
};
