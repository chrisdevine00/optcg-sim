import type { CardScript } from '../../src/dsl.ts';

/** OP03-118 Ikoku Sovereignty. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const OP03_118: CardScript = {
  cardId: 'OP03-118',
  textHash: '1192d6eb3c4d36',
  verified: {
    source:
      'cards/overrides/OP03-118.json (official card list cross-check, card text in cards/data)',
    date: '2026-12-18',
  },
  abilities: [
    {
      id: 'counter',
      label: 'Up to 1 of your Leader or Character cards gains +5000 power during this battle',
      kind: 'activate',
      when: 'counter',
      effect: [
        {
          do: {
            power: {
              target: {
                from: ['leader', 'characters'],
                owner: 'you',
                pick: {
                  upTo: 1,
                },
              },
              amount: 5000,
              duration: 'battle',
            },
          },
        },
      ],
    },
    {
      id: 'trigger',
      label:
        'You may trash 2 cards from your hand: add up to 1 card from the top of your deck to the top of your Life cards',
      kind: 'trigger',
      cost: [
        {
          trash: {
            from: 'hand',
            owner: 'you',
            pick: {
              exactly: 2,
            },
          },
        },
      ],
      effect: [
        {
          do: {
            move: {
              what: {
                from: 'deckTop',
                owner: 'you',
                pick: {
                  upTo: 1,
                },
              },
              to: {
                zone: 'life',
                position: 'top',
              },
            },
          },
        },
      ],
    },
  ],
  rulings: [
    'QA-OP03 Q47: the [Trigger] resolves between the two points of a Double Attack, so the added Life card is there for the second damage',
  ],
};
