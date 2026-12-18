import type { CardScript } from '../../src/dsl.ts';

/** OP07-015 Monkey.D.Dragon. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const OP07_015: CardScript = {
  cardId: 'OP07-015',
  textHash: '1d6cf36d112fea',
  verified: {
    source: 'cards/overrides/OP07-015.json (card text in cards/data)',
    date: '2026-12-18',
  },
  keywords: ['Rush'],
  abilities: [
    {
      id: 'on-play',
      label: 'Give up to 2 rested DON!! cards to your Leader or 1 of your Characters',
      kind: 'auto',
      when: ['onPlay'],
      effect: [
        {
          do: {
            giveDon: {
              n: 2,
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
  rulings: [
    'Read (as OP12-013): "up to 2" asks a count (None, 1 or 2), then one card among the Leader and the Characters; the DON!! come from the rested DON!! of the cost area',
  ],
};
