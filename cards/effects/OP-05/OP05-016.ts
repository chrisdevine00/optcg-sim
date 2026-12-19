import type { CardScript } from '../../src/dsl.ts';

/** OP05-016 Morley. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const OP05_016: CardScript = {
  cardId: 'OP05-016',
  textHash: '0e95249db61ff3',
  verified: {
    source: 'cards/overrides/OP05-016.json (card text in cards/data)',
    date: '2026-12-18',
  },
  abilities: [
    {
      id: 'when-attacking',
      label:
        'If this Character has 7000 power or more, your opponent cannot activate [Blocker] during this battle',
      kind: 'auto',
      when: ['whenAttacking'],
      effect: [
        {
          if: { self: { power: { gte: 7000 } } },
          then: [
            {
              do: {
                restrict: {
                  target: { from: 'self', owner: 'you' },
                  what: 'cannotActivateBlockerAgainstIt',
                  duration: 'battle',
                },
              },
            },
          ],
        },
      ],
    },
    {
      id: 'trigger',
      label: 'You may trash 1 card from your hand: if your Leader is multicolored, play this card',
      kind: 'trigger',
      cost: [{ trash: { from: 'hand', owner: 'you', pick: { exactly: 1 } } }],
      effect: [
        {
          if: { leader: { multicolor: true } },
          then: [{ do: { play: { what: { from: 'self', owner: 'you' } } } }],
        },
      ],
    },
  ],
};
