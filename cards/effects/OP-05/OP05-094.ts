import type { CardScript } from '../../src/dsl.ts';

/** OP05-094 Haute Couture Patch★Work. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const OP05_094: CardScript = {
  cardId: 'OP05-094',
  textHash: '065d9d37a3ef1f',
  verified: {
    source: 'cards/overrides/OP05-094.json (Limitless page, cross-checked 2026-12-18)',
    date: '2026-12-18',
  },
  abilities: [
    {
      id: 'main',
      label:
        'Give up to 1 opposing Character -3 cost; then up to 1 opposing cost-0 Character does not become active in the next Refresh Phase',
      kind: 'activate',
      when: 'main',
      effect: [
        {
          do: {
            cost: {
              target: {
                from: 'characters',
                owner: 'opponent',
                pick: {
                  upTo: 1,
                },
              },
              amount: -3,
              duration: 'thisTurn',
            },
          },
        },
        {
          do: {
            skipRefresh: {
              from: 'characters',
              owner: 'opponent',
              filter: {
                cost: {
                  eq: 0,
                },
              },
              pick: {
                upTo: 1,
              },
            },
          },
        },
      ],
    },
    {
      id: 'trigger',
      label: 'Draw 2 cards and trash 1 card from your hand',
      kind: 'trigger',
      effect: [
        {
          do: {
            draw: 2,
          },
        },
        {
          do: {
            trashFromHand: {
              from: 'hand',
              owner: 'you',
              pick: {
                exactly: 1,
              },
            },
          },
        },
      ],
    },
  ],
};
