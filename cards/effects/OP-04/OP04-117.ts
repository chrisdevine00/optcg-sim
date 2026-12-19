import type { CardScript } from '../../src/dsl.ts';

/** OP04-117 Heavenly Fire. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const OP04_117: CardScript = {
  cardId: 'OP04-117',
  textHash: '02a2fc4bff7815',
  verified: {
    source: 'cards/overrides/OP04-117.json (Limitless page, cross-checked 2026-12-18)',
    date: '2026-12-18',
  },
  abilities: [
    {
      id: 'main',
      kind: 'activate',
      when: 'main',
      label:
        "Add up to 1 of your opponent's Characters with cost 3 or less to the top or bottom of their Life face-up",
      effect: [
        {
          do: {
            move: {
              what: {
                from: 'characters',
                owner: 'opponent',
                filter: {
                  cost: {
                    lte: 3,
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
      kind: 'trigger',
      label:
        'Add 1 Life card to your hand: add up to 1 card from your hand to the top of your Life',
      cost: [
        {
          lifeToHand: {
            from: 'topOrBottom',
            n: 1,
          },
        },
      ],
      effect: [
        {
          do: {
            move: {
              what: {
                from: 'hand',
                owner: 'you',
                pick: {
                  upTo: 1,
                },
              },
              to: {
                zone: 'life',
                position: 'top',
              },
            },
          },
        },
      ],
    },
  ],
};
