import type { CardScript } from '../../src/dsl.ts';

/** OP03-003 Izo. Scripted from the verified text in cards/data (docs/research/OP-03-scripting-g1.md). */
export const OP03_003: CardScript = {
  cardId: 'OP03-003',
  textHash: '1750d154f54d2f',
  verified: {
    source:
      'cards/overrides/OP03-003.json (official OP-03 card list cross-check, card text in cards/data)',
    date: '2026-12-19',
  },
  abilities: [
    {
      id: 'on-play',
      label:
        'Look at 5; reveal up to 1 card with a type including "Whitebeard Pirates" other than [Izo] and add it to your hand; the rest to the bottom in any order',
      kind: 'auto',
      when: ['onPlay'],
      effect: [
        {
          do: {
            lookAtTop: {
              n: 5,
              take: [
                {
                  pick: { upTo: 1 },
                  filter: {
                    all: [{ typeIncludes: 'Whitebeard Pirates' }, { not: { name: 'Izo' } }],
                  },
                  reveal: true,
                  to: 'hand',
                },
              ],
              rest: 'bottomAnyOrder',
            },
          },
        },
      ],
    },
  ],
  rulings: [
    'reading (as OP13-065): "a type including" is `typeIncludes`; any category; the search may take nothing (CR 8-4-4-2); every card named exactly [Izo] is excluded',
  ],
};
