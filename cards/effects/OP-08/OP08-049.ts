import type { CardScript } from '../../src/dsl.ts';

/** OP08-049 Speed Jil. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const OP08_049: CardScript = {
  cardId: 'OP08-049',
  textHash: '0044b4b8b35001',
  verified: {
    source: 'cards/overrides/OP08-049.json (Limitless page, cross-checked 2026-12-18)',
    date: '2026-12-18',
  },
  abilities: [
    {
      id: 'on-play',
      label:
        'Reveal 1 from the top of your deck and place it at the top or bottom; if its type includes "Whitebeard Pirates", this Character gains [Rush] this turn',
      kind: 'auto',
      when: ['onPlay'],
      effect: [
        {
          do: {
            reveal: {
              from: 'deckTop',
              n: 1,
              bind: 'revealed',
            },
          },
        },
        {
          do: {
            lookAtTop: {
              n: 1,
              take: [],
              rest: 'topOrBottomAnyOrder',
            },
          },
        },
        {
          if: {
            ref: 'revealed',
            matches: {
              typeIncludes: 'Whitebeard Pirates',
            },
          },
          then: [
            {
              do: {
                grant: {
                  target: {
                    from: 'self',
                    owner: 'you',
                  },
                  keyword: 'Rush',
                  duration: 'thisTurn',
                },
              },
            },
          ],
        },
      ],
    },
  ],
  rulings: [
    'R15: the revealed card is shown to both players, then the player chooses the top or bottom after seeing it; the type test reads the revealed card whichever end it went to (reveal then look at 1, as OP14-044 and OP17-050)',
  ],
};
