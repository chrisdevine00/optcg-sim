import type { CardScript } from '../../src/dsl.ts';

/** OP06-043 Aramaki. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const OP06_043: CardScript = {
  cardId: 'OP06-043',
  textHash: '142aed03b4e0a1',
  verified: {
    source: 'cards/overrides/OP06-043.json (Limitless page, cross-checked)',
    date: '2026-12-18',
  },
  keywords: ['Blocker'],
  abilities: [
    {
      id: 'activate',
      label:
        "Trash 1 card from your hand and place 1 Character with a cost of 2 or less at the bottom of the owner's deck: +3000 power this turn",
      kind: 'activate',
      when: 'activateMain',
      oncePerTurn: true,
      cost: [
        { trash: { from: 'hand', owner: 'you', pick: { exactly: 1 } } },
        {
          move: {
            from: 'characters',
            owner: 'any',
            filter: { cost: { lte: 2 } },
            pick: { exactly: 1 },
          },
          to: { zone: 'deck', position: 'bottom' },
        },
      ],
      effect: [
        {
          do: {
            power: {
              target: { from: 'self', owner: 'you' },
              amount: 3000,
              duration: 'thisTurn',
            },
          },
        },
      ],
    },
  ],
  rulings: [
    "QA-OP06 Q19: not usable when neither field has a Character with a cost of 2 or less (either player's Character may pay, OP-06 wave G1)",
    'owner (2026-12-21): a cost is not an effect, so an opponent\'s card that cannot be removed by your opponent\'s effects may pay, and their "removed by your opponent\'s effect" watchers and replacements ignore it; an unqualified "leaves the field" watcher still sees it',
  ],
};
