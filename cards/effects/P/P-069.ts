import type { CardScript } from '../../src/dsl.ts';

/** P-069 Koala. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const P_069: CardScript = {
  cardId: 'P-069',
  textHash: '0173b91799bcc7',
  verified: {
    source: 'cards/overrides/P-069.json (card text in cards/data)',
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
              to: {
                from: ['leader', 'characters'],
                owner: 'you',
                pick: {
                  exactly: 1,
                },
              },
            },
          },
        },
      ],
    },
  ],
};
