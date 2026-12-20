import type { CardScript } from '../../src/dsl.ts';

/** ST06-014 Shockwave. Scripted from the verified text in cards/data (docs/research/ST-01-09-scripting-g4.md). */
export const ST06_014: CardScript = {
  cardId: 'ST06-014',
  textHash: '0aaef704cd57fd',
  verified: {
    source:
      'cards/overrides/ST06-014.json (official card list, series 569006, read 2026-12-19; card text in cards/data)',
    date: '2026-12-19',
  },
  abilities: [
    {
      id: 'counter',
      label:
        "[Counter] Up to 1 of your Leader or Character cards gains +4000 power during this battle. Then, K.O. up to 1 of your opponent's active Characters with a cost of 3 or less",
      kind: 'activate',
      when: 'counter',
      effect: [
        {
          do: {
            power: {
              target: { from: ['leader', 'characters'], owner: 'you', pick: { upTo: 1 } },
              amount: 4000,
              duration: 'battle',
            },
          },
        },
        {
          do: {
            ko: {
              from: 'characters',
              owner: 'opponent',
              filter: { all: [{ state: 'active' }, { cost: { lte: 3 } }] },
              pick: { upTo: 1 },
            },
          },
        },
      ],
    },
    {
      id: 'trigger',
      label: "[Trigger] K.O. up to 1 of your opponent's Characters with a cost of 4 or less",
      kind: 'trigger',
      effect: [
        {
          do: {
            ko: {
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
};
