import type { CardScript } from '../../src/dsl.ts';

/** P-147 Miss.Valentine(Mikita). Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const P_147: CardScript = {
  cardId: 'P-147',
  textHash: '0392e472bfcd68',
  verified: {
    source: 'cards/overrides/P-147.json (official Japanese card list, read by hand 2026-12-21)',
    date: '2026-12-21',
  },
  abilities: [
    {
      id: 'power',
      label:
        'If there is a Character with a cost of 0 or 8 or more, this Character gains +2000 power',
      kind: 'permanent',
      conditions: [
        {
          any: [
            { exists: { from: 'characters', owner: 'any', filter: { cost: { eq: 0 } } } },
            { exists: { from: 'characters', owner: 'any', filter: { cost: { gte: 8 } } } },
          ],
        },
      ],
      apply: [{ power: { target: { from: 'self', owner: 'you' }, amount: 2000 } }],
    },
    {
      id: 'on-ko',
      label:
        'Add up to 1 Character with a type including "Baroque Works" from your trash to your hand',
      kind: 'auto',
      when: ['onKO'],
      effect: [
        {
          do: {
            move: {
              what: {
                from: 'trash',
                owner: 'you',
                filter: { all: [{ category: ['Character'] }, { typeIncludes: 'Baroque Works' }] },
                pick: { upTo: 1 },
              },
              to: { zone: 'hand' },
            },
          },
        },
      ],
    },
  ],
  rulings: [
    'reading: "a Character" is either player\'s, this Character included (cost 3, so it never qualifies itself); current cost, read continuously',
  ],
};
