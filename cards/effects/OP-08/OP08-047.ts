import type { CardScript } from '../../src/dsl.ts';

/** OP08-047 Jozu. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const OP08_047: CardScript = {
  cardId: 'OP08-047',
  textHash: '0b7857f58f7431',
  verified: {
    source: 'cards/overrides/OP08-047.json (card text in cards/data)',
    date: '2026-12-18',
  },
  abilities: [
    {
      id: 'on-play',
      label:
        "You may return 1 of your other Characters to the hand: return up to 1 Character with cost 6 or less to its owner's hand",
      kind: 'auto',
      when: ['onPlay'],
      cost: [
        {
          move: {
            from: 'characters',
            owner: 'you',
            filter: { isSelf: false },
            pick: { exactly: 1 },
          },
          to: { zone: 'hand' },
        },
      ],
      effect: [
        {
          do: {
            move: {
              what: {
                from: 'characters',
                owner: 'any',
                filter: { cost: { lte: 6 } },
                pick: { upTo: 1 },
              },
              to: { zone: 'hand' },
            },
          },
        },
      ],
    },
  ],
  rulings: [
    'as OP18-058: the Character returned as the cost is in the hand when the effect resolves, so it cannot be the target; "Character" with no owner is any Character on the field',
  ],
};
