import type { CardScript } from '../../src/dsl.ts';

/** EB01-035 Ms. Monday. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const EB01_035: CardScript = {
  cardId: 'EB01-035',
  textHash: '1cae94a967e677',
  verified: {
    source: 'cards/overrides/EB01-035.json (card text in cards/data)',
    date: '2026-12-18',
  },
  abilities: [
    {
      id: 'on-play',
      label:
        "If your Leader's type includes Baroque Works, up to 1 of your Leader or Character cards gains +1000 power during this turn",
      kind: 'auto',
      when: ['onPlay'],
      effect: [
        {
          if: {
            leader: {
              typeIncludes: 'Baroque Works',
            },
          },
          then: [
            {
              do: {
                power: {
                  target: {
                    from: ['leader', 'characters'],
                    owner: 'you',
                    pick: {
                      upTo: 1,
                    },
                  },
                  amount: 1000,
                  duration: 'thisTurn',
                },
              },
            },
          ],
        },
      ],
    },
    {
      id: 'trigger',
      label: 'DON!! -1: play this card',
      kind: 'trigger',
      cost: [
        {
          donMinus: 1,
        },
      ],
      effect: [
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
};
