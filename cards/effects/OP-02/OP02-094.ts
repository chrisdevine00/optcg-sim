import type { CardScript } from '../../src/dsl.ts';

/** OP02-094 Isuka. Scripted from the verified text in cards/data (docs/research/OP-02-scripting-g4.md). */
export const OP02_094: CardScript = {
  cardId: 'OP02-094',
  textHash: '01650b7e89e45b',
  verified: {
    source:
      'cards/overrides/OP02-094.json (Limitless OP-02 text page, cross-check; card text in cards/data)',
    date: '2026-12-19',
  },
  abilities: [
    {
      id: 'battle-ko',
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
      oncePerTurn: true,
      label:
        "[DON!! x1] [Once Per Turn] When this Character battles and K.O.'s your opponent's Character, set this Character as active",
      effect: [{ do: { setActive: { from: 'self', owner: 'you' } } }],
    },
  ],
  rulings: [
    'reading (as OP04-086, audit R22): only a K.O. in a battle this Character was in; [DON!! x1] is read when the K.O. happens',
  ],
};
