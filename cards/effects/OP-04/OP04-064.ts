import type { CardScript } from '../../src/dsl.ts';

/** OP04-064 Ms. All Sunday. */
export const OP04_064: CardScript = {
  cardId: 'OP04-064',
  textHash: '02c470fd4f473e',
  verified: {
    source: 'cards/overrides/OP04-064.json (card text in cards/data, Limitless page cross-checked)',
    date: '2026-12-18',
  },
  abilities: [
    {
      id: 'on-play',
      label:
        'Add up to 1 DON!! from your DON!! deck and rest it; then, if you have 6 or more DON!! on your field, draw 1 card',
      kind: 'auto',
      when: ['onPlay'],
      effect: [
        { do: { addDon: [{ n: 1, state: 'rested', upTo: true }] } },
        { if: { cmp: [{ donOnField: 'you' }, '>=', 6] }, then: [{ do: { draw: 1 } }] },
      ],
    },
    {
      id: 'trigger',
      label: 'DON!! \u22122: play this card',
      kind: 'trigger',
      cost: [{ donMinus: 2 }],
      effect: [{ do: { play: { what: { from: 'self', owner: 'you' } } } }],
    },
  ],
  rulings: [
    "QA-OP04 Q40: the DON!! count is read after the added DON!! (a Crocodile Leader's re-add counts)",
    'QA-OP04 Q41: the [Trigger] play is not optional once the DON!! \u22122 is paid',
  ],
};
