import type { CardScript } from '../../src/dsl.ts';

/** ST06-001 Sakazuki. Scripted from the verified text in cards/data (docs/research/ST-01-09-scripting-g4.md). */
export const ST06_001: CardScript = {
  cardId: 'ST06-001',
  textHash: '0e7f5f75890041',
  verified: {
    source:
      'cards/overrides/ST06-001.json (official card list, series 569006, read 2026-12-19; card text in cards/data)',
    date: '2026-12-19',
  },
  abilities: [
    {
      id: 'activate',
      label:
        "[Activate: Main] [Once Per Turn] ③, you may trash 1 card from your hand: K.O. up to 1 of your opponent's Characters with a cost of 0",
      kind: 'activate',
      when: 'activateMain',
      oncePerTurn: true,
      cost: [{ restDon: 3 }, { trash: { from: 'hand', owner: 'you', pick: { exactly: 1 } } }],
      effect: [
        {
          do: {
            ko: {
              from: 'characters',
              owner: 'opponent',
              filter: { cost: { eq: 0 } },
              pick: { upTo: 1 },
            },
          },
        },
      ],
    },
  ],
  rulings: [
    'QA-ST06 reading: the 3 DON!! and the hand trash are both costs, paid in full or not at all; the K.O. is on cost 0 (current), opposing Leader excluded',
  ],
};
