import type { CardScript } from '../../src/dsl.ts';

/** ST04-015 Brachio Bomber. Scripted from the verified text in cards/data (docs/research/ST-01-09-scripting-g3.md). */
export const ST04_015: CardScript = {
  cardId: 'ST04-015',
  textHash: '07a98008275860',
  verified: {
    source:
      'cards/overrides/ST04-015.json (official card list cross-check, card text in cards/data)',
    date: '2026-12-19',
  },
  abilities: [
    {
      id: 'main',
      label:
        "K.O. up to 1 of your opponent's Characters with a cost of 6 or less, then add up to 1 DON!! card and set it as active",
      kind: 'activate',
      when: 'main',
      effect: [
        {
          do: {
            ko: {
              from: 'characters',
              owner: 'opponent',
              filter: { cost: { lte: 6 } },
              pick: { upTo: 1 },
            },
          },
        },
        { do: { addDon: [{ n: 1, state: 'active', upTo: true }] } },
      ],
    },
    {
      id: 'trigger',
      label: 'Add up to 1 DON!! card and set it as active',
      kind: 'trigger',
      effect: [{ do: { addDon: [{ n: 1, state: 'active', upTo: true }] } }],
    },
  ],
};
