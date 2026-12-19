import type { CardScript } from '../../src/dsl.ts';

/** EB01-047 Laboon. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const EB01_047: CardScript = {
  cardId: 'EB01-047',
  textHash: '1da4c3130f6782',
  verified: {
    source: 'cards/overrides/EB01-047.json (card text in cards/data)',
    date: '2026-12-18',
  },
  abilities: [
    {
      id: 'koed',
      label: "When a Character is K.O.'d, draw 1 card and trash 1 card from your hand",
      kind: 'auto',
      oncePerTurn: true,
      // Either player's Character, this one included (EB-01 wave G1, QA-EB01 Q18).
      when: [{ event: 'koed', filter: { category: ['Character'] }, owner: 'any' }],
      effect: [
        { do: { draw: 1 } },
        { do: { trashFromHand: { from: 'hand', owner: 'you', pick: { exactly: 1 } } } },
      ],
    },
  ],
  rulings: [
    "QA-EB01 EB01-047 Q18: this Character K.O.'d alone activates it",
    "reading (R8): either player's Character, by battle or effect; one use for several K.O.'d at once",
  ],
};
