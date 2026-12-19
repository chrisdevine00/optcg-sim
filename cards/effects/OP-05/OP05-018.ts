import type { CardScript } from '../../src/dsl.ts';

/** OP05-018 Emporio Energy Hormone. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const OP05_018: CardScript = {
  cardId: 'OP05-018',
  textHash: '138f1b56f24ac6',
  verified: {
    source: 'cards/overrides/OP05-018.json (card text in cards/data)',
    date: '2026-12-18',
  },
  abilities: [
    {
      id: 'counter',
      label:
        'Up to 1 of your Leader or Characters gains +3000 power this battle; then play up to 1 {Revolutionary Army} Character with 5000 power or less from your hand',
      kind: 'activate',
      when: 'counter',
      effect: [
        {
          do: {
            power: {
              target: { from: ['leader', 'characters'], owner: 'you', pick: { upTo: 1 } },
              amount: 3000,
              duration: 'battle',
            },
          },
        },
        {
          do: {
            play: {
              what: {
                from: 'hand',
                owner: 'you',
                filter: {
                  all: [
                    { category: ['Character'] },
                    { type: 'Revolutionary Army' },
                    { power: { lte: 5000 } },
                  ],
                },
                pick: { upTo: 1 },
              },
            },
          },
        },
      ],
    },
    {
      id: 'trigger',
      label: 'Play up to 1 {Revolutionary Army} Character with 5000 power or less from your hand',
      kind: 'trigger',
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
                    { type: 'Revolutionary Army' },
                    { power: { lte: 5000 } },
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
    'Reading: "Then, play" is not "If you do": the play happens even when no power target was chosen',
  ],
};
