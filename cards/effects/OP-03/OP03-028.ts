import type { CardScript } from '../../src/dsl.ts';

/** OP03-028 Jango. Scripted from the verified text in cards/data (docs/research/OP-03-scripting-g2.md). */
export const OP03_028: CardScript = {
  cardId: 'OP03-028',
  textHash: '1b08e4dc2a9402',
  verified: {
    source: 'cards/overrides/OP03-028.json (official OP-03 card list, card text in cards/data)',
    date: '2026-12-19',
  },
  abilities: [
    {
      id: 'on-play',
      label:
        "[On Play] Choose one: set up to 1 of your {East Blue} type Leader or Character cards with a cost of 6 or less as active; or rest this Character and up to 1 of your opponent's Characters",
      kind: 'auto',
      when: ['onPlay'],
      effect: [
        {
          chooseOne: [
            [
              {
                do: {
                  setActive: {
                    from: ['leader', 'characters'],
                    owner: 'you',
                    filter: {
                      all: [
                        { type: 'East Blue' },
                        { any: [{ category: ['Leader'] }, { cost: { lte: 6 } }] },
                      ],
                    },
                    pick: { upTo: 1 },
                  },
                },
              },
            ],
            [
              { do: { rest: { from: 'self', owner: 'you' } } },
              { do: { rest: { from: 'characters', owner: 'opponent', pick: { upTo: 1 } } } },
            ],
          ],
          labels: [
            'Set up to 1 of your {East Blue} type Leader or Character cards with a cost of 6 or less as active',
            "Rest this Character and up to 1 of your opponent's Characters",
          ],
        },
      ],
    },
  ],
  rulings: [
    'QA-OP03 Q12: the set-active target must have the {East Blue} type (a cost 6 or less Character of another type is not offered)',
    'QA-OP03 Q13: in the second mode Jango must rest (it is not an "up to"); the opponent pick is the optional part',
    'reading (R13): an {East Blue} Leader is eligible for the first mode (a Leader has no cost, M6b-Q48); either mode may be chosen even when it does nothing',
  ],
};
