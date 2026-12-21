import type { CardScript } from '../../src/dsl.ts';

/** P-091 Shirahoshi. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const P_091: CardScript = {
  cardId: 'P-091',
  textHash: '08f2801b4808e2',
  verified: {
    source: 'cards/overrides/P-091.json (official English card list, cross-checked 2026-10-28)',
    date: '2026-12-21',
  },
  abilities: [
    {
      id: 'on-play',
      label:
        'Play up to 1 {Neptunian} or {Fish-Man Island} Character with a cost of 5 or less from your hand',
      kind: 'auto',
      when: ['onPlay'],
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
                    { any: [{ type: 'Neptunian' }, { type: 'Fish-Man Island' }] },
                    { cost: { lte: 5 } },
                  ],
                },
                pick: { upTo: 1 },
              },
            },
          },
        },
      ],
    },
    {
      id: 'rush',
      label:
        'You may rest this Character: up to 1 of your {Neptunian} Characters can attack Characters on the turn it is played',
      kind: 'activate',
      when: 'activateMain',
      cost: [{ restSelf: true }],
      effect: [
        {
          do: {
            grant: {
              target: {
                from: 'characters',
                owner: 'you',
                filter: { type: 'Neptunian' },
                pick: { upTo: 1 },
              },
              keyword: 'Rush: Character',
              duration: 'thisTurn',
            },
          },
        },
      ],
    },
  ],
  rulings: [
    'reading: "can attack Characters on the turn in which it is played" is [Rush: Character] granted for this turn (EB04-007\'s keyword); it is useful only to a Character played this turn, but any Neptunian may be picked (an "up to 1" with no pick is allowed); Shirahoshi herself is {Merfolk}/{Fish-Man Island}, not {Neptunian}; no Once Per Turn on the text',
  ],
};
