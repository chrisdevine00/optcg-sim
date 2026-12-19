import type { CardScript } from '../../src/dsl.ts';

/** OP03-080 Kaku. Scripted from the verified text in cards/data (docs/research/OP-03-scripting-g4.md). */
export const OP03_080: CardScript = {
  cardId: 'OP03-080',
  textHash: '1bf3192a051a95',
  verified: {
    source: 'cards/overrides/OP03-080.json (official OP-03 card list, card text in cards/data)',
    date: '2026-12-19',
  },
  abilities: [
    {
      id: 'on-play',
      label:
        '[On Play] You may place 2 cards with a type including "CP" from your trash at the bottom of your deck in any order: K.O. up to 1 of your opponent\'s Characters with a cost of 3 or less',
      kind: 'auto',
      when: ['onPlay'],
      cost: [
        {
          move: {
            from: 'trash',
            owner: 'you',
            filter: {
              typeIncludes: 'CP',
            },
            pick: {
              exactly: 2,
            },
          },
          to: {
            zone: 'deck',
            position: 'bottom',
          },
        },
      ],
      effect: [
        {
          do: {
            ko: {
              from: 'characters',
              owner: 'opponent',
              filter: {
                cost: {
                  lte: 3,
                },
              },
              pick: {
                upTo: 1,
              },
            },
          },
        },
      ],
    },
  ],
  rulings: [
    'as OP07-080 / OP07-092: exactly 2 cards whose type includes "CP" (CP9, CP6, CP0 ...) from the trash, placed at the bottom in an order you choose; with fewer than 2 the cost cannot be paid',
  ],
};
