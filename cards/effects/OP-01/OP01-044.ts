import type { CardScript } from '../../src/dsl.ts';

/** OP01-044 Shachi. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const OP01_044: CardScript = {
  cardId: 'OP01-044',
  textHash: '0e05fcc3eb33e1',
  verified: {
    source: 'cards/overrides/OP01-044.json (Limitless cross-check, card text in cards/data)',
    date: '2026-12-19',
  },
  keywords: ['Blocker'],
  abilities: [
    {
      id: 'on-play',
      label: "[On Play] If you don't have [Penguin], play up to 1 [Penguin] from your hand",
      kind: 'auto',
      when: ['onPlay'],
      effect: [
        {
          if: { none: { from: 'characters', owner: 'you', filter: { name: 'Penguin' } } },
          then: [
            {
              do: {
                play: {
                  what: {
                    from: 'hand',
                    owner: 'you',
                    filter: { all: [{ category: ['Character'] }, { name: 'Penguin' }] },
                    pick: { upTo: 1 },
                  },
                },
              },
            },
          ],
        },
      ],
    },
  ],
  rulings: [
    'QA-OP01 Q99: [Shachi & Penguin] is another name and does not count as [Penguin], nor can it be played',
    'reading R11: none of your Characters has the exact name; read at resolution',
  ],
};
