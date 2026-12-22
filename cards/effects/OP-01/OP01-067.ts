import type { CardScript } from '../../src/dsl.ts';

/** OP01-067 Crocodile. Scripted from the verified text in cards/data (docs/research/OP-01-scripting-g3.md). */
export const OP01_067: CardScript = {
  cardId: 'OP01-067',
  textHash: '0a3dbb8028744c',
  verified: {
    source: 'cards/overrides/OP01-067.json (Limitless cross-check, card text in cards/data)',
    date: '2026-12-19',
  },
  keywords: ['Banish'],
  abilities: [
    {
      id: 'event-discount',
      label: '[DON!! x1] Give blue Events in your hand -1 cost',
      kind: 'permanent',
      conditions: [{ donGiven: 1 }],
      apply: [
        {
          cost: {
            target: {
              from: 'hand',
              owner: 'you',
              filter: { all: [{ category: ['Event'] }, { color: 'Blue' }] },
            },
            amount: -1,
          },
        },
      ],
    },
  ],
  rulings: [
    'QA-OP01 Q54: the cost never goes below 0, however many Crocodiles',
    "Owner (OP-01.17, 2026-12-21): the Event's cost really becomes 1 lower while in hand (`cost`), for any effect that reads it and for its activation, floor 0",
  ],
};
