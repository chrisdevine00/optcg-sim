import type { CardScript } from '../../src/dsl.ts';

/** PRB02-017 Boa Hancock. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const PRB02_017: CardScript = {
  cardId: 'PRB02-017',
  textHash: '134b68c005116d',
  verified: {
    source:
      'cards/overrides/PRB02-017.json (official card list / Limitless page cross-check, card text in cards/data)',
    date: '2026-12-21',
  },
  abilities: [
    {
      id: 'on-play',
      label:
        "You may trash 1 card with a [Trigger] from your hand: your opponent's rested Leader or up to 1 of your opponent's Characters other than [Monkey.D.Luffy] cannot attack until the end of your opponent's next End Phase",
      kind: 'auto',
      when: ['onPlay'],
      cost: [
        {
          trash: {
            from: 'hand',
            owner: 'you',
            filter: { hasTrigger: true },
            pick: { exactly: 1 },
          },
        },
      ],
      effect: [
        {
          do: {
            restrict: {
              target: {
                from: ['leader', 'characters'],
                owner: 'opponent',
                filter: {
                  any: [
                    { all: [{ category: ['Leader'] }, { state: 'rested' }] },
                    {
                      all: [{ category: ['Character'] }, { not: { name: 'Monkey.D.Luffy' } }],
                    },
                  ],
                },
                pick: { upTo: 1 },
              },
              what: 'cannotAttack',
              duration: 'untilEndOfOpponentsNextTurn',
            },
          },
        },
      ],
    },
    {
      id: 'trigger',
      label: "K.O. up to 1 of your opponent's Characters with a cost of 4 or less",
      kind: 'trigger',
      effect: [
        {
          do: {
            ko: {
              from: 'characters',
              owner: 'opponent',
              filter: { cost: { lte: 4 } },
              pick: { upTo: 1 },
            },
          },
        },
      ],
    },
  ],
  rulings: [
    'QA-PRB02 Q10: an active Character may be chosen (only the Leader needs to be rested)',
    "reading R5: one choice of up to 1 card among the opponent's rested Leader and their Characters not named [Monkey.D.Luffy]; the player may also choose none",
  ],
};
