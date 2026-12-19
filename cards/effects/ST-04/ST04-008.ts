import type { CardScript } from '../../src/dsl.ts';

/** ST04-008 Jack. Scripted from the verified text in cards/data (docs/research/ST-01-09-scripting-g3.md). */
export const ST04_008: CardScript = {
  cardId: 'ST04-008',
  textHash: '19aac7fdc74563',
  verified: {
    source:
      'cards/overrides/ST04-008.json (official card list cross-check, card text in cards/data)',
    date: '2026-12-19',
  },
  abilities: [
    {
      id: 'on-play',
      label: 'Trash 1 card from your hand: add up to 1 DON!! card and set it as active',
      kind: 'auto',
      when: ['onPlay'],
      cost: [{ trash: { from: 'hand', owner: 'you', pick: { exactly: 1 } } }],
      effect: [{ do: { addDon: [{ n: 1, state: 'active', upTo: true }] } }],
    },
  ],
};
