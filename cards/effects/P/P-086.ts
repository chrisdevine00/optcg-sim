import type { CardScript } from '../../src/dsl.ts';

/** P-086 Trafalgar Law (Leader). Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const P_086: CardScript = {
  cardId: 'P-086',
  textHash: '0030d295119f61',
  verified: { source: 'cards/overrides/P-086.json (card text in cards/data)', date: '2026-12-21' },
  abilities: [
    {
      id: 'activate',
      label:
        'DON!! -3, you may place 1 of your Characters with 3000 power or more at the bottom of your deck: play up to 1 {Heart Pirates} Character with cost 4 or less from your hand',
      kind: 'activate',
      when: 'activateMain',
      oncePerTurn: true,
      cost: [
        { donMinus: 3 },
        {
          move: {
            from: 'characters',
            owner: 'you',
            filter: { power: { gte: 3000 } },
            pick: { exactly: 1 },
          },
          to: { zone: 'deck', position: 'bottom' },
        },
      ],
      effect: [
        {
          do: {
            play: {
              what: {
                from: 'hand',
                owner: 'you',
                filter: {
                  all: [
                    { category: ['Character'] },
                    { type: 'Heart Pirates' },
                    { cost: { lte: 4 } },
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
  rulings: [
    'reading (audit R4): the cost Character is one of your own, read at its current power after DON!! -3 is paid (EB01-011 shape); a Character that is the only one you have may be placed and a Heart Pirates Character may then be played from hand',
    'source: Limitless prints "1 of your Characters" (override P-086)',
  ],
};
