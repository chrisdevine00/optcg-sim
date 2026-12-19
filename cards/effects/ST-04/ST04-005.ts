import type { CardScript } from '../../src/dsl.ts';

/** ST04-005 Queen. Scripted from the verified text in cards/data (docs/research/ST-01-09-scripting-g3.md). */
export const ST04_005: CardScript = {
  cardId: 'ST04-005',
  textHash: '1ad1ed2dbe98c4',
  verified: {
    source:
      'cards/overrides/ST04-005.json (official card list cross-check, card text in cards/data)',
    date: '2026-12-19',
  },
  keywords: ['Blocker'],
  abilities: [
    {
      id: 'on-play',
      label: 'DON!! -1: draw 2 cards and trash 1 card from your hand',
      kind: 'auto',
      when: ['onPlay'],
      cost: [{ donMinus: 1 }],
      effect: [
        { do: { draw: 2 } },
        { do: { trashFromHand: { from: 'hand', owner: 'you', pick: { exactly: 1 } } } },
      ],
    },
  ],
};
