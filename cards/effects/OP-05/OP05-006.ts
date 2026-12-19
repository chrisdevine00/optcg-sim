import type { CardScript } from '../../src/dsl.ts';

/** OP05-006 Koala. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const OP05_006: CardScript = {
  cardId: 'OP05-006',
  textHash: '1278cdab891cb4',
  verified: {
    source: 'cards/overrides/OP05-006.json (card text in cards/data)',
    date: '2026-12-18',
  },
  abilities: [
    {
      id: 'on-play',
      label:
        "If your Leader has the {Revolutionary Army} type, give up to 1 of your opponent's Characters -3000 power this turn",
      kind: 'auto',
      when: ['onPlay'],
      effect: [
        {
          if: { leader: { type: 'Revolutionary Army' } },
          then: [
            {
              do: {
                power: {
                  target: { from: 'characters', owner: 'opponent', pick: { upTo: 1 } },
                  amount: -3000,
                  duration: 'thisTurn',
                },
              },
            },
          ],
        },
      ],
    },
  ],
};
