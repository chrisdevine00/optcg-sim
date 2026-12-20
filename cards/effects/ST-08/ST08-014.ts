import type { CardScript } from '../../src/dsl.ts';

/** ST08-014 Gum-Gum Bell. Scripted from the verified text in cards/data (docs/research/ST-01-09-scripting-g5.md). */
export const ST08_014: CardScript = {
  cardId: 'ST08-014',
  textHash: '1dc2a5df010709',
  verified: {
    source:
      'cards/overrides/ST08-014.json (official card list and Limitless, card text in cards/data)',
    date: '2026-12-19',
  },
  abilities: [
    {
      id: 'main',
      label:
        "You may add 1 card from the top of your Life cards to your hand: give up to 1 of your opponent's Characters -7 cost during this turn",
      kind: 'activate',
      when: 'main',
      costOptional: true,
      cost: [{ lifeToHand: { from: 'top', n: 1 } }],
      effect: [
        {
          do: {
            cost: {
              target: { from: 'characters', owner: 'opponent', pick: { upTo: 1 } },
              amount: -7,
              duration: 'thisTurn',
            },
          },
        },
      ],
    },
    {
      id: 'trigger',
      label:
        'Add up to 1 black Character card with a cost of 2 or less from your trash to your hand',
      kind: 'trigger',
      effect: [
        {
          do: {
            move: {
              what: {
                from: 'trash',
                owner: 'you',
                filter: {
                  all: [{ category: ['Character'] }, { color: 'Black' }, { cost: { lte: 2 } }],
                },
                pick: { upTo: 1 },
              },
              to: { zone: 'hand' },
            },
          },
        },
      ],
    },
  ],
};
