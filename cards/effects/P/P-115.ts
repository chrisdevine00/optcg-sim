import type { CardScript } from '../../src/dsl.ts';

/** P-115 Boa Hancock. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const P_115: CardScript = {
  cardId: 'P-115',
  textHash: '071dcea836963e',
  verified: {
    source: 'cards/overrides/P-115.json (official English card list, cross-checked 2026-10-28)',
    date: '2026-12-21',
  },
  abilities: [
    {
      id: 'on-play',
      label: 'Give up to 1 rested DON!! card to your Leader or 1 of your Characters',
      kind: 'auto',
      when: ['onPlay'],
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
    {
      id: 'trigger',
      label: 'Play up to 1 yellow Character with 5000 power or less and a [Trigger] from your hand',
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
                    { color: 'Yellow' },
                    { power: { lte: 5000 } },
                    { hasTrigger: true },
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
};
