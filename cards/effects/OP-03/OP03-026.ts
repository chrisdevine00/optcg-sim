import type { CardScript } from '../../src/dsl.ts';

/** OP03-026 Kuroobi. Scripted from the verified text in cards/data (docs/research/OP-03-scripting-g2.md). */
export const OP03_026: CardScript = {
  cardId: 'OP03-026',
  textHash: '12e8b6fb586147',
  verified: {
    source: 'cards/overrides/OP03-026.json (official OP-03 card list, card text in cards/data)',
    date: '2026-12-19',
  },
  abilities: [
    {
      id: 'on-play',
      label:
        "[On Play] If your Leader has the {East Blue} type, rest up to 1 of your opponent's Characters",
      kind: 'auto',
      when: ['onPlay'],
      effect: [
        {
          if: { leader: { type: 'East Blue' } },
          then: [{ do: { rest: { from: 'characters', owner: 'opponent', pick: { upTo: 1 } } } }],
        },
      ],
    },
    {
      id: 'trigger',
      label: '[Trigger] Play this card',
      kind: 'trigger',
      effect: [{ do: { play: { what: { from: 'self', owner: 'you' } } } }],
    },
  ],
};
