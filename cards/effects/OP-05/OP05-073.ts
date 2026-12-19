import type { CardScript } from '../../src/dsl.ts';

/** OP05-073 Miss Doublefinger(Zala). Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const OP05_073: CardScript = {
  cardId: 'OP05-073',
  textHash: '05f50f050e0635',
  verified: {
    source: 'cards/overrides/OP05-073.json (card text in cards/data)',
    date: '2026-12-18',
  },
  abilities: [
    {
      id: 'on-play',
      label: 'You may trash 1 card from your hand: add up to 1 DON!! card and rest it',
      kind: 'auto',
      when: ['onPlay'],
      cost: [{ trash: { from: 'hand', owner: 'you', pick: { exactly: 1 } } }],
      effect: [{ do: { addDon: [{ n: 1, state: 'rested', upTo: true }] } }],
    },
    {
      id: 'trigger',
      label: 'DON!! -1: play this card',
      kind: 'trigger',
      cost: [{ donMinus: 1 }],
      effect: [{ do: { play: { what: { from: 'self', owner: 'you' } } } }],
    },
  ],
};
