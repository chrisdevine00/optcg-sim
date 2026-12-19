import type { CardScript } from '../../src/dsl.ts';

/** OP05-011 Bartholomew Kuma. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const OP05_011: CardScript = {
  cardId: 'OP05-011',
  textHash: '1f6336bcf7aa25',
  verified: {
    source: 'cards/overrides/OP05-011.json (card text in cards/data)',
    date: '2026-12-18',
  },
  abilities: [
    {
      id: 'on-play',
      label: "K.O. up to 1 of your opponent's Characters with 2000 power or less",
      kind: 'auto',
      when: ['onPlay'],
      effect: [
        {
          do: {
            ko: {
              from: 'characters',
              owner: 'opponent',
              filter: { power: { lte: 2000 } },
              pick: { upTo: 1 },
            },
          },
        },
      ],
    },
    {
      id: 'trigger',
      label: 'If your Leader is multicolored, play this card',
      kind: 'trigger',
      effect: [
        {
          if: { leader: { multicolor: true } },
          then: [{ do: { play: { what: { from: 'self', owner: 'you' } } } }],
        },
      ],
    },
  ],
};
