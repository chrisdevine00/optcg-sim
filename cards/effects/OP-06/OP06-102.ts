import type { CardScript } from '../../src/dsl.ts';

/** OP06-102 Kamakiri. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const OP06_102: CardScript = {
  cardId: 'OP06-102',
  textHash: '19c64b0e3f1b77',
  verified: {
    source: 'cards/overrides/OP06-102.json (Limitless page, read 2026-12-18)',
    date: '2026-12-18',
  },
  abilities: [
    {
      id: 'activate',
      label:
        "Place 1 Stage with a cost of 1 at the bottom of the owner's deck: K.O. up to 1 of your opponent's Characters with a cost of 2 or less",
      kind: 'activate',
      when: 'activateMain',
      oncePerTurn: true,
      cost: [
        {
          move: { from: 'stage', owner: 'any', filter: { cost: { eq: 1 } }, pick: { exactly: 1 } },
          to: { zone: 'deck', position: 'bottom' },
        },
      ],
      effect: [
        {
          do: {
            ko: {
              from: 'characters',
              owner: 'opponent',
              filter: { cost: { lte: 2 } },
              pick: { upTo: 1 },
            },
          },
        },
      ],
    },
    {
      id: 'trigger',
      label: 'If you have 2 or less Life cards, play this card',
      kind: 'trigger',
      effect: [
        {
          if: { cmp: [{ life: 'you' }, '<=', 2] },
          then: [{ do: { play: { what: { from: 'self', owner: 'you' } } } }],
        },
      ],
    },
  ],
  rulings: [
    "QA-OP06 Q48: the opponent's Stage with a cost of 1 may be placed at the bottom of their deck (OP-06 wave G1)",
    'owner (2026-12-21): a cost is not an effect, so an opponent\'s card that cannot be removed by your opponent\'s effects may pay, and their "removed by your opponent\'s effect" watchers and replacements ignore it; an unqualified "leaves the field" watcher still sees it',
  ],
};
