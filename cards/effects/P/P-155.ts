import type { CardScript } from '../../src/dsl.ts';

/** P-155 Trafalgar Law. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const P_155: CardScript = {
  cardId: 'P-155',
  textHash: '1546bdf7c414d3',
  verified: {
    source: 'cards/overrides/P-155.json (card text in cards/data)',
    date: '2026-12-15',
  },
  abilities: [
    {
      id: 'when-attacking',
      label:
        "You may trash 1 card with a [Trigger] from your hand: give up to 1 of your opponent's Characters -2000 power during this turn",
      kind: 'auto',
      when: ['whenAttacking'],
      cost: [
        {
          trash: {
            from: 'hand',
            owner: 'you',
            filter: {
              hasTrigger: true,
            },
            pick: {
              exactly: 1,
            },
          },
        },
      ],
      effect: [
        {
          do: {
            power: {
              target: {
                from: 'characters',
                owner: 'opponent',
                pick: {
                  upTo: 1,
                },
              },
              amount: -2000,
              duration: 'thisTurn',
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
  rulings: [
    'reading (as ST36-002): the [Trigger] "If" is an effect condition, so the [Trigger] may be used and do nothing at 4 or more Life',
  ],
};
