import type { CardScript } from '../../src/dsl.ts';

/** ST05-002 Ain. Scripted from the verified text in cards/data (docs/research/ST-01-09-scripting-g3.md). */
export const ST05_002: CardScript = {
  cardId: 'ST05-002',
  textHash: '06b43c458b3482',
  verified: {
    source:
      'cards/overrides/ST05-002.json (official card list cross-check, card text in cards/data)',
    date: '2026-12-19',
  },
  abilities: [
    {
      id: 'on-play',
      label: 'Add up to 1 DON!! card and rest it',
      kind: 'auto',
      when: ['onPlay'],
      effect: [{ do: { addDon: [{ n: 1, state: 'rested', upTo: true }] } }],
    },
  ],
};
