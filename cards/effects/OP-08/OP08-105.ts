import type { CardScript } from '../../src/dsl.ts';

/** OP08-105 Jewelry Bonney. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const OP08_105: CardScript = {
  cardId: 'OP08-105',
  textHash: '1409c0c773ea02',
  verified: {
    source: 'cards/overrides/OP08-105.json (card text in cards/data)',
    date: '2026-12-18',
  },
  abilities: [
    {
      id: 'life-removed',
      label:
        "When a card is removed from your opponent's Life cards, draw 2 and trash 1 card from your hand",
      kind: 'auto',
      when: [{ event: 'lifeRemoved', owner: 'opponent' }],
      conditions: [{ donGiven: 1 }, { yourTurn: true }],
      oncePerTurn: true,
      effect: [
        { do: { draw: 2 } },
        { do: { trashFromHand: { from: 'hand', owner: 'you', pick: { exactly: 1 } } } },
      ],
    },
    {
      id: 'trigger',
      label: 'Draw 2 cards and trash 1 card from your hand',
      kind: 'trigger',
      effect: [
        { do: { draw: 2 } },
        { do: { trashFromHand: { from: 'hand', owner: 'you', pick: { exactly: 1 } } } },
      ],
    },
  ],
  rulings: [
    "QA-OP08 Q23, Q26, Q27: fires on every removal from the opponent's Life, damage and either player's effect included",
  ],
};
