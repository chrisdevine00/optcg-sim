import type { CardScript } from '../../src/dsl.ts';

/** OP03-024 Gin. Scripted from the verified text in cards/data (docs/research/OP-03-scripting-g2.md). */
export const OP03_024: CardScript = {
  cardId: 'OP03-024',
  textHash: '1056eed5a3b607',
  verified: {
    source: 'cards/overrides/OP03-024.json (official OP-03 card list, card text in cards/data)',
    date: '2026-12-19',
  },
  abilities: [
    {
      id: 'on-play',
      label:
        "[On Play] If your Leader has the {East Blue} type, rest up to 2 of your opponent's Characters with a cost of 4 or less",
      kind: 'auto',
      when: ['onPlay'],
      effect: [
        {
          if: { leader: { type: 'East Blue' } },
          then: [
            {
              do: {
                rest: {
                  from: 'characters',
                  owner: 'opponent',
                  filter: { cost: { lte: 4 } },
                  pick: { upTo: 2 },
                },
              },
            },
          ],
        },
      ],
    },
  ],
};
