import type { CardScript } from '../../src/dsl.ts';

/** OP01-061 Kaido. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const OP01_061: CardScript = {
  cardId: 'OP01-061',
  textHash: '1c95220937f608',
  verified: {
    source: 'cards/overrides/OP01-061.json (Limitless OP-01 text page, card text in cards/data)',
    date: '2026-12-18',
  },
  abilities: [
    {
      id: 'ko-watch',
      label:
        "[DON!! x1][Your Turn][Once Per Turn] When your opponent's Character is K.O.'d: add up to 1 DON!! and set it as active",
      kind: 'auto',
      when: [{ event: 'koed', owner: 'opponent', filter: { category: ['Character'] } }],
      conditions: [{ donGiven: 1 }, { yourTurn: true }],
      oncePerTurn: true,
      effect: [{ do: { addDon: [{ n: 1, state: 'active', upTo: true }] } }],
    },
  ],
  rulings: [
    'QA-OP01 Q44: the [DON!! x1] is read at the K.O.',
    'reading (audit R3): any cause of K.O.',
  ],
};
