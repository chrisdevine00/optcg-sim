import type { CardScript } from '../../src/dsl.ts';

/** ST02-009 Trafalgar Law. Scripted from the verified text in cards/data (docs/research/ST-01-09-scripting-g1.md). */
export const ST02_009: CardScript = {
  cardId: 'ST02-009',
  textHash: '09a4d746105f95',
  verified: {
    source:
      'cards/overrides/ST02-009.json (official card list cross-check, card text in cards/data)',
    date: '2026-12-18',
  },
  abilities: [
    {
      id: 'on-play',
      label:
        '[On Play] Set up to 1 of your {Supernovas} or {Heart Pirates} rested Characters with a cost of 5 or less as active',
      kind: 'auto',
      when: ['onPlay'],
      effect: [
        {
          do: {
            setActive: {
              from: 'characters',
              owner: 'you',
              filter: {
                all: [
                  { any: [{ type: 'Supernovas' }, { type: 'Heart Pirates' }] },
                  { state: 'rested' },
                  { cost: { lte: 5 } },
                ],
              },
              pick: { upTo: 1 },
            },
          },
        },
      ],
    },
  ],
  rulings: ['QA-ST1-4 Q24, Q25: Characters only, not the Leader'],
};
