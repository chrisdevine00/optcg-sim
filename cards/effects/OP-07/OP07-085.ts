import type { CardScript } from '../../src/dsl.ts';

/** OP07-085 Stussy. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const OP07_085: CardScript = {
  cardId: 'OP07-085',
  textHash: '01be036a891c0a',
  verified: {
    source: 'cards/overrides/OP07-085.json (card text in cards/data)',
    date: '2026-11-24',
  },
  abilities: [
    {
      id: 'on-play',
      label: "You may trash 1 of your Characters: K.O. up to 1 of your opponent's Characters",
      kind: 'auto',
      when: ['onPlay'],
      cost: [{ trash: { from: 'characters', owner: 'you', pick: { exactly: 1 } } }],
      effect: [{ do: { ko: { from: 'characters', owner: 'opponent', pick: { upTo: 1 } } } }],
    },
  ],
  rulings: ['QA-OP07 Q20: the Character trashed as the cost may be Stussy herself'],
};
