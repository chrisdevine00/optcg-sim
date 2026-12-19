import type { CardScript } from '../../src/dsl.ts';

/** OP06-103 Kawamatsu. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const OP06_103: CardScript = {
  cardId: 'OP06-103',
  textHash: '0f08bbd9ab46f8',
  verified: {
    source: 'cards/overrides/OP06-103.json (card text in cards/data)',
    date: '2026-12-18',
  },
  abilities: [
    {
      id: 'when-attacking',
      label:
        "Trash 2 cards from your hand: add up to 1 of your Characters with 0 power to the top or bottom of the owner's Life face-up",
      kind: 'auto',
      when: ['whenAttacking'],
      cost: [
        {
          trash: {
            from: 'hand',
            owner: 'you',
            pick: {
              exactly: 2,
            },
          },
        },
      ],
      effect: [
        {
          do: {
            move: {
              what: {
                from: 'characters',
                owner: 'you',
                filter: {
                  power: {
                    eq: 0,
                  },
                },
                pick: {
                  upTo: 1,
                },
              },
              to: {
                zone: 'life',
                position: 'topOrBottom',
                faceUp: true,
              },
            },
          },
        },
      ],
    },
    {
      id: 'trigger',
      label: 'If your opponent has 3 or less Life cards, play this card',
      kind: 'trigger',
      effect: [
        {
          if: {
            cmp: [
              {
                life: 'opponent',
              },
              '<=',
              3,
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
