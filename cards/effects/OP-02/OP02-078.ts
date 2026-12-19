import type { CardScript } from '../../src/dsl.ts';

/** OP02-078 Daifugo. Scripted from the verified text in cards/data (docs/research/OP-02-scripting-g4.md). */
export const OP02_078: CardScript = {
  cardId: 'OP02-078',
  textHash: '0596554fb61ae3',
  verified: {
    source:
      'cards/overrides/OP02-078.json (Limitless OP-02 text page, cross-check; card text in cards/data)',
    date: '2026-12-19',
  },
  abilities: [
    {
      id: 'on-play',
      kind: 'auto',
      when: ['onPlay'],
      label:
        'DON!! -2: play up to 1 {SMILE} Character other than [Daifugo] with a cost of 3 or less from your hand',
      cost: [{ donMinus: 2 }],
      effect: [
        {
          do: {
            play: {
              what: {
                from: 'hand',
                owner: 'you',
                filter: {
                  all: [
                    { category: ['Character'] },
                    { type: 'SMILE' },
                    { not: { name: 'Daifugo' } },
                    { cost: { lte: 3 } },
                  ],
                },
                pick: { upTo: 1 },
              },
            },
          },
        },
      ],
    },
  ],
  rulings: [
    'reading: "[SMILE] type" is the exact type {SMILE}; cost is the printed cost in hand; the DON!! -2 is paid first and the hand pick is asked at max 0 when nothing qualifies (hidden-gate rule)',
  ],
};
