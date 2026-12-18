import type { CardScript } from '../../src/dsl.ts';

/** OP08-111 S-Shark. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const OP08_111: CardScript = {
  cardId: 'OP08-111',
  textHash: '112be0cbbd9fb9',
  verified: {
    source: 'cards/overrides/OP08-111.json (card text in cards/data)',
    date: '2026-12-18',
  },
  abilities: [
    {
      id: 'when-attacking',
      label: '[DON!! x1] Your opponent cannot activate [Blocker] during this battle',
      kind: 'auto',
      when: ['whenAttacking'],
      conditions: [
        {
          donGiven: 1,
        },
      ],
      effect: [
        {
          do: {
            restrict: {
              target: {
                from: 'self',
                owner: 'you',
              },
              what: 'cannotActivateBlockerAgainstIt',
              duration: 'battle',
            },
          },
        },
      ],
    },
    {
      id: 'trigger',
      label:
        'You may trash 1 card from your hand: if you have 2 or less Life cards, play this card',
      kind: 'trigger',
      cost: [
        {
          trash: {
            from: 'hand',
            owner: 'you',
            pick: {
              exactly: 1,
            },
          },
        },
      ],
      effect: [
        {
          if: {
            cmp: [
              {
                life: 'you',
              },
              '<=',
              2,
            ],
          },
          then: [
            {
              do: {
                play: {
                  what: {
                    from: 'self',
                    owner: 'you',
                  },
                },
              },
            },
          ],
        },
      ],
    },
  ],
};
