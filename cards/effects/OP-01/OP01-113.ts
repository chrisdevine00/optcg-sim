import type { CardScript } from '../../src/dsl.ts';

/** OP01-113 Holedem. Scripted from the verified text in cards/data (docs/research/OP-01-scripting-g5.md). */
export const OP01_113: CardScript = {
  cardId: 'OP01-113',
  textHash: '1f297cc510810a',
  verified: {
    source: 'cards/overrides/OP01-113.json (Limitless OP-01 text page, official card list, card text in cards/data)',
    date: '2026-12-19',
  },
  abilities: [
    {
      id: 'on-ko',
      label: 'Add up to 1 DON!! from your DON!! deck and rest it',
      kind: 'auto',
      when: ['onKO'],
      effect: [{ do: { addDon: [{ n: 1, state: 'rested', upTo: true }] } }],
    },
  ],
  rulings: ['QA-OP01 Q91: fires on a K.O. by battle or by an effect, on either turn'],
};
