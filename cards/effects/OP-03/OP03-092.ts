import type { CardScript } from '../../src/dsl.ts';

/** OP03-092 Rob Lucci. Scripted from the verified text in cards/data (docs/research/OP-03-scripting-g4.md). */
export const OP03_092: CardScript = {
  cardId: 'OP03-092',
  textHash: '0694766a5ca0e0',
  verified: {
    source: 'cards/overrides/OP03-092.json (official OP-03 card list, card text in cards/data)',
    date: '2026-12-19',
  },
  abilities: [
    {
      id: 'on-play',
      label:
        '[On Play] You may place 2 cards with a type including "CP" from your trash at the bottom of your deck in any order: This Character gains [Rush] during this turn',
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
            grant: {
              target: {
                from: 'self',
                owner: 'you',
              },
              keyword: 'Rush',
              duration: 'thisTurn',
            },
          },
        },
      ],
    },
  ],
  rulings: [
    'as OP07-080: exactly 2 "CP" cards from the trash to the bottom of the deck in an order you choose; declining or being unable to pay gives no [Rush]',
  ],
};
