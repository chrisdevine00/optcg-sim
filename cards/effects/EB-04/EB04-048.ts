import type { CardScript } from '../../src/dsl.ts';

/** EB04-048 Rob Lucci. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const EB04_048: CardScript = {
  cardId: 'EB04-048',
  textHash: '0a76f7c61a90e9',
  verified: {
    source:
      'cards/overrides/EB04-048.json (official card list / Limitless page cross-check, card text in cards/data)',
    date: '2026-12-21',
  },
  abilities: [
    {
      id: 'trash-scaling',
      label:
        'With a Leader whose type includes "CP": +1000 power and +2 cost for every 5 cards in your trash',
      kind: 'permanent',
      conditions: [{ leader: { typeIncludes: 'CP' } }],
      apply: [
        {
          power: {
            target: { from: 'self', owner: 'you' },
            amount: { mul: [{ div: [{ trash: 'you' }, 5] }, 1000] },
          },
        },
        {
          cost: {
            target: { from: 'self', owner: 'you' },
            amount: { mul: [{ div: [{ trash: 'you' }, 5] }, 2] },
          },
        },
      ],
    },
    {
      id: 'on-play',
      label: 'You may trash 1 of your Characters: draw 1 card',
      kind: 'auto',
      when: ['onPlay'],
      cost: [{ trash: { from: 'characters', owner: 'you', pick: { exactly: 1 } } }],
      effect: [{ do: { draw: 1 } }],
    },
  ],
  rulings: [
    'reading R3: per full 5 cards (floor), counted live; the Leader check is on a type that includes "CP" (CP0, CP9), read live',
    'QA-OP07 Q20 (OP07-085, the same cost): the Character trashed as the cost may be this one',
  ],
};
