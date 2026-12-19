import type { CardScript } from '../../src/dsl.ts';

/** OP05-005 Karasu. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const OP05_005: CardScript = {
  cardId: 'OP05-005',
  textHash: '17adb39e8b0fe0',
  verified: {
    source: 'cards/overrides/OP05-005.json (card text in cards/data)',
    date: '2026-12-18',
  },
  abilities: [
    {
      id: 'on-play',
      label:
        "If your Leader has the {Revolutionary Army} type, give up to 1 of your opponent's Leader or Characters -1000 power this turn",
      kind: 'auto',
      when: ['onPlay'],
      effect: [
        {
          if: { leader: { type: 'Revolutionary Army' } },
          then: [
            {
              do: {
                power: {
                  target: { from: ['leader', 'characters'], owner: 'opponent', pick: { upTo: 1 } },
                  amount: -1000,
                  duration: 'thisTurn',
                },
              },
            },
          ],
        },
      ],
    },
    {
      id: 'when-attacking',
      label:
        "If this Character has 7000 power or more, give up to 1 of your opponent's Leader or Characters -1000 power this turn",
      kind: 'auto',
      when: ['whenAttacking'],
      effect: [
        {
          if: { self: { power: { gte: 7000 } } },
          then: [
            {
              do: {
                power: {
                  target: { from: ['leader', 'characters'], owner: 'opponent', pick: { upTo: 1 } },
                  amount: -1000,
                  duration: 'thisTurn',
                },
              },
            },
          ],
        },
      ],
    },
  ],
  rulings: ['QA-OP05 Q7: the [When Attacking] needs no {Revolutionary Army} Leader'],
};
