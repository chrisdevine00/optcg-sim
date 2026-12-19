import type { CardScript } from '../../src/dsl.ts';

/** ST10-009 Jean Bart. Scripted from the verified text in cards/data (ST-10-14 group 1). */
export const ST10_009: CardScript = {
  cardId: 'ST10-009',
  textHash: '1db310428a2733',
  verified: {
    source: 'cards/overrides/ST10-009.json (Limitless cross-check, card text in cards/data)',
    date: '2026-12-18',
  },
  abilities: [
    {
      id: 'on-play',
      label: '(1): add up to 1 DON!! and set it as active',
      kind: 'auto',
      when: ['onPlay'],
      cost: [
        {
          restDon: 1,
        },
      ],
      effect: [
        {
          do: {
            addDon: [
              {
                n: 1,
                state: 'active',
                upTo: true,
              },
            ],
          },
        },
      ],
    },
  ],
};
