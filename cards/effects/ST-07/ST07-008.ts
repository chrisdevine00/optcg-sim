import type { CardScript } from '../../src/dsl.ts';

/** ST07-008 Charlotte Pudding. Scripted from the verified text in cards/data (docs/research/ST-01-09-scripting-g4.md). */
export const ST07_008: CardScript = {
  cardId: 'ST07-008',
  textHash: '1b00bed56817b0',
  verified: {
    source:
      'cards/overrides/ST07-008.json (official card list, series 569007, read 2026-12-19; card text in cards/data)',
    date: '2026-12-19',
  },
  abilities: [
    {
      id: 'on-play',
      label:
        "[On Play] Look at up to 1 card from the top of your or your opponent's Life cards and place it at the top or bottom",
      kind: 'auto',
      when: ['onPlay'],
      effect: [{ do: { lookAtLife: { owner: 'any', n: 1, place: 'topOrBottom' } } }],
    },
  ],
};
