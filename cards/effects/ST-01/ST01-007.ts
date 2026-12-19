import type { CardScript } from '../../src/dsl.ts';

/** ST01-007 Nami. Scripted from the verified text in cards/data (docs/research/ST-01-09-scripting-g1.md). */
export const ST01_007: CardScript = {
  cardId: 'ST01-007',
  textHash: '0583b67aa43a9d',
  verified: {
    source:
      'cards/overrides/ST01-007.json (official card list cross-check, card text in cards/data)',
    date: '2026-12-18',
  },
  abilities: [
    {
      id: 'give-don',
      label: '[Once Per Turn] Give up to 1 rested DON!! to your Leader or 1 of your Characters',
      kind: 'activate',
      when: 'activateMain',
      oncePerTurn: true,
      effect: [
        {
          do: {
            giveDon: {
              n: 1,
              state: 'rested',
              to: { from: ['leader', 'characters'], owner: 'you', pick: { exactly: 1 } },
            },
          },
        },
      ],
    },
  ],
  rulings: ['QA-ST1-4 Q6: Nami may give the DON!! to herself'],
};
