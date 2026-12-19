import type { CardScript } from '../../src/dsl.ts';

/** OP05-004 Emporio.Ivankov. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const OP05_004: CardScript = {
  cardId: 'OP05-004',
  textHash: '00e71cffa41ab8',
  verified: {
    source: 'cards/overrides/OP05-004.json (card text in cards/data)',
    date: '2026-12-18',
  },
  abilities: [
    {
      id: 'activate',
      label:
        'Once per turn: if this Character has 7000 power or more, play up to 1 {Revolutionary Army} Character with 5000 power or less other than [Emporio.Ivankov] from your hand',
      kind: 'activate',
      when: 'activateMain',
      oncePerTurn: true,
      effect: [
        {
          if: { self: { power: { gte: 7000 } } },
          then: [
            {
              do: {
                play: {
                  what: {
                    from: 'hand',
                    owner: 'you',
                    filter: {
                      all: [
                        { category: ['Character'] },
                        { type: 'Revolutionary Army' },
                        { power: { lte: 5000 } },
                        { not: { name: 'Emporio.Ivankov' } },
                      ],
                    },
                    pick: { upTo: 1 },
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
    'Reading (DECISIONS 2026-11-24, B3A-R1): the leading "If" has no colon, so it is an effect condition: Once Per Turn is spent even when the power is under 7000; the pick is "up to 1", asked even with no match in hand',
  ],
};
