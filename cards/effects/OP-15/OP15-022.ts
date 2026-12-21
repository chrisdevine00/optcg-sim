import type { CardScript } from '../../src/dsl.ts';

/** OP15-022 Brook (Leader). Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const OP15_022: CardScript = {
  cardId: 'OP15-022',
  textHash: '1291bb38d2cd9d',
  verified: {
    source:
      'cards/overrides/OP15-022.json (official card list, series 569115, the cached copy read 2026-12-21)',
    date: '2026-12-21',
  },
  rules: [{ deckOutAtEndOfTurn: true }],
  abilities: [
    {
      id: 'mill-ready',
      label:
        'Trash 4 cards from the top of your deck. Then, if your deck has 0 cards, set up to 1 of your Characters as active',
      kind: 'activate',
      when: 'activateMain',
      oncePerTurn: true,
      effect: [
        { do: { mill: { player: 'you', n: 4 } } },
        {
          if: { cmp: [{ deck: 'you' }, '=', 0] },
          then: [{ do: { setActive: { from: 'characters', owner: 'you', pick: { upTo: 1 } } } }],
        },
      ],
    },
  ],
  rulings: [
    'RL-26, QA-OP15 Brook row 1: the loss comes at the end of the turn the deck reaches 0; cards added back do not cancel it (held wave G3, `rules.deckOutAtEndOfTurn`)',
    'QA-OP15 Brook row 2: with 3 or fewer cards in the deck, all are trashed and a Character may be set active',
    'QA-OP10 OP10-098: a Leader negated when the deck reaches 0 loses at once',
    "reading (held audit R9): at the end of that turn (the opponent's included), whatever the deck holds then",
    'owner (2026-12-21, walk-through OP-15.1): negated while the deck is at 0, it loses at once (CR 1-2-1-1-2, 9-2-1-2); with a refilled deck, the loss due at the end of the turn stands',
  ],
};
