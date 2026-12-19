import type { CardScript } from '../../src/dsl.ts';

/** P-051 Shanks. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const P_051: CardScript = {
  cardId: 'P-051',
  textHash: '1f68f64d9002d3',
  verified: {
    source: 'cards/overrides/P-051.json (card text in cards/data)',
    date: '2026-12-18',
  },
  abilities: [
    {
      id: 'when-attacking',
      label:
        'You may trash any number of cards from your hand: this Character gains +1000 power during this battle for every card trashed',
      kind: 'auto',
      when: ['whenAttacking'],
      effect: [
        {
          if: { cmp: [{ hand: 'you' }, '>=', 1] },
          then: [
            {
              do: {
                trashFromHand: {
                  from: 'hand',
                  owner: 'you',
                  pick: { any: true },
                  bind: 'trashed',
                },
              },
            },
            {
              do: {
                power: {
                  target: { from: 'self', owner: 'you' },
                  amount: { mul: [{ refCount: 'trashed' }, 1000] },
                  duration: 'battle',
                },
              },
            },
          ],
        },
      ],
    },
  ],
  rulings: [
    'reading (as OP15-002): "You may trash any number" is the pick itself (choosing none is the decline); the gate is the public hand size (1 or more) (not what the hand holds); the bonus is +1000 times the cards actually trashed',
  ],
};
