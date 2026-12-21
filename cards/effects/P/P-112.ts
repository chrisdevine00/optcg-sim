import type { CardScript } from '../../src/dsl.ts';

/** P-112 Nami. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const P_112: CardScript = {
  cardId: 'P-112',
  textHash: '088de1ad99d80d',
  verified: {
    source: 'cards/overrides/P-112.json (official English card list, cross-checked 2026-10-28)',
    date: '2026-12-21',
  },
  abilities: [
    {
      id: 'on-play',
      label:
        'If your Leader is [Nami], give up to 1 rested DON!! card to your Leader; then play up to 1 Character with a cost of 2 or less from your hand',
      kind: 'auto',
      when: ['onPlay'],
      effect: [
        {
          if: { leader: { name: 'Nami' } },
          then: [
            {
              do: {
                giveDon: {
                  n: 1,
                  state: 'rested',
                  to: { from: 'leader', owner: 'you', pick: { exactly: 1 } },
                },
              },
            },
            {
              do: {
                play: {
                  what: {
                    from: 'hand',
                    owner: 'you',
                    filter: { all: [{ category: ['Character'] }, { cost: { lte: 2 } }] },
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
    'reading (R9): the condition covers both sentences (as P-075 R5): with another Leader nothing happens, not even the play; the play does not depend on a DON!! having been given',
  ],
};
