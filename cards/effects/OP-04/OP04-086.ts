import type { CardScript } from '../../src/dsl.ts';

/** OP04-086 Chinjao. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const OP04_086: CardScript = {
  cardId: 'OP04-086',
  textHash: '027fb33b963475',
  verified: {
    source:
      'cards/overrides/OP04-086.json (official card list, series 569104, read 2026-12-19; OP-04 engine wave)',
    date: '2026-12-19',
  },
  abilities: [
    {
      id: 'battle-ko',
      label:
        "[DON!! x1] When this Character battles and K.O.'s your opponent's Character, draw 2 cards and trash 2 cards from your hand",
      kind: 'auto',
      when: [
        {
          event: 'koed',
          filter: { category: ['Character'] },
          owner: 'opponent',
          inBattleWith: 'self',
        },
      ],
      conditions: [{ donGiven: 1 }],
      effect: [
        { do: { draw: 2 } },
        { do: { trashFromHand: { from: 'hand', owner: 'you', pick: { exactly: 2 } } } },
      ],
    },
  ],
  rulings: [
    'reading (audit R22): only a K.O. in a battle this Character was in, in practice it attacks a Character and wins; [DON!! x1] is read when the K.O. happens (OP-04 wave G2)',
  ],
};
