import type { CardScript } from '../../src/dsl.ts';

/** ST05-016 Lion's Threat Imperial Earth Bind. Scripted from the verified text in cards/data (docs/research/ST-01-09-scripting-g4.md). */
export const ST05_016: CardScript = {
  cardId: 'ST05-016',
  textHash: '05d35d098b47a8',
  verified: {
    source:
      'cards/overrides/ST05-016.json (official card list, series 569005, read 2026-12-19; card text in cards/data)',
    date: '2026-12-19',
  },
  abilities: [
    {
      id: 'main',
      label: "[Main] DON!! -2: K.O. up to 1 of your opponent's Characters with a cost of 5 or less",
      kind: 'activate',
      when: 'main',
      cost: [{ donMinus: 2 }],
      effect: [
        {
          do: {
            ko: {
              from: 'characters',
              owner: 'opponent',
              filter: { cost: { lte: 5 } },
              pick: { upTo: 1 },
            },
          },
        },
      ],
    },
    {
      id: 'trigger',
      label: 'Add up to 1 DON!! card from your DON!! deck and set it as active',
      kind: 'trigger',
      effect: [{ do: { addDon: [{ n: 1, state: 'active', upTo: true }] } }],
    },
  ],
};
