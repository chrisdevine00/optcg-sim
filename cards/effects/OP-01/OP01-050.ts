import type { CardScript } from '../../src/dsl.ts';

/** OP01-050 Penguin. Scripted from the verified text in cards/data (docs/research/OP-01-scripting-g3.md). */
export const OP01_050: CardScript = {
  cardId: 'OP01-050',
  textHash: '16ce4a03a1d0c5',
  verified: {
    source: 'cards/overrides/OP01-050.json (Limitless cross-check, card text in cards/data)',
    date: '2026-12-19',
  },
  keywords: ['Blocker'],
  abilities: [
    {
      id: 'on-play',
      label: "[On Play] If you don't have [Shachi], play up to 1 [Shachi] from your hand",
      kind: 'auto',
      when: ['onPlay'],
      effect: [
        {
          if: { none: { from: 'characters', owner: 'you', filter: { name: 'Shachi' } } },
          then: [
            {
              do: {
                play: {
                  what: {
                    from: 'hand',
                    owner: 'you',
                    filter: { all: [{ category: ['Character'] }, { name: 'Shachi' }] },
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
    'QA-OP01 Q100: [Shachi & Penguin] is another name and does not count as [Shachi], nor can it be played',
    'reading R11: none of your Characters has the exact name; read at resolution',
  ],
};
