import type { CardScript } from '../../src/dsl.ts';

/** OP07-038 Boa Hancock (Leader). Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const OP07_038: CardScript = {
  cardId: 'OP07-038',
  textHash: '06776ce21b4a3e',
  verified: {
    source: 'cards/overrides/OP07-038.json (card text in cards/data)',
    date: '2026-11-24',
  },
  abilities: [
    {
      id: 'removed',
      label:
        'Your turn, once per turn: when a Character is removed from the field by your effect, if you have 5 or less cards in hand, draw 1 card',
      kind: 'auto',
      optional: true,
      oncePerTurn: true,
      when: [
        {
          event: 'removed',
          owner: 'you',
          filter: { category: ['Character'] },
          cause: 'yourEffect',
        },
        {
          event: 'removed',
          owner: 'opponent',
          filter: { category: ['Character'] },
          cause: 'yourEffect',
        },
      ],
      conditions: [{ yourTurn: true }, { cmp: [{ hand: 'you' }, '<=', 5] }],
      effect: [{ do: { draw: 1 } }],
    },
  ],
  rulings: [
    'QA-OP07 Q14: the effect may be declined and used on a later removal; the Once Per Turn is spent only when it resolves',
    "Reading R3: either player's Character counts (owner, 2026-12-21: a removal paid as a cost is not by your effect and does not count; a K.O. paid as a cost is a K.O. by effects and does); the hand size is a condition of the ability (read when a Character is removed), so with 6 or more cards it does not activate and Once Per Turn is not spent",
  ],
};
