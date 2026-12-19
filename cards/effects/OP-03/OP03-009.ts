import type { CardScript } from '../../src/dsl.ts';

/** OP03-009 Haruta. Scripted from the verified text in cards/data (docs/research/OP-03-scripting-g1.md). */
export const OP03_009: CardScript = {
  cardId: 'OP03-009',
  textHash: '0173b91799bcc7',
  verified: {
    source:
      'cards/overrides/OP03-009.json (official OP-03 card list cross-check, card text in cards/data)',
    date: '2026-12-19',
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
};
