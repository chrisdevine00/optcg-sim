import type { CardScript } from '../../src/dsl.ts';

/** OP04-100 Capone"Gang"Bege. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const OP04_100: CardScript = {
  cardId: 'OP04-100',
  textHash: '075c552dcb9ae4',
  verified: {
    source: 'cards/overrides/OP04-100.json (Limitless page, cross-checked 2026-12-18)',
    date: '2026-12-18',
  },
  abilities: [
    {
      id: 'trigger',
      kind: 'trigger',
      label: "Up to 1 of your opponent's Leader or Character cards cannot attack during this turn",
      effect: [
        {
          do: {
            restrict: {
              target: {
                from: ['leader', 'characters'],
                owner: 'opponent',
                pick: {
                  upTo: 1,
                },
              },
              what: 'cannotAttack',
              duration: 'thisTurn',
            },
          },
        },
      ],
    },
  ],
};
