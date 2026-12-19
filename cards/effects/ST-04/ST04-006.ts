import type { CardScript } from '../../src/dsl.ts';

/** ST04-006 Sasaki. Scripted from the verified text in cards/data (docs/research/ST-01-09-scripting-g3.md). */
export const ST04_006: CardScript = {
  cardId: 'ST04-006',
  textHash: '1ddd53d0b93fe3',
  verified: {
    source:
      'cards/overrides/ST04-006.json (official card list cross-check, card text in cards/data)',
    date: '2026-12-19',
  },
  abilities: [
    {
      id: 'on-play',
      label: 'DON!! -1: draw 1 card',
      kind: 'auto',
      when: ['onPlay'],
      cost: [{ donMinus: 1 }],
      effect: [{ do: { draw: 1 } }],
    },
  ],
};
