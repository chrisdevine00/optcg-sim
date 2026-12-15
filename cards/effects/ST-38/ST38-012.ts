import type { CardScript } from '../../src/dsl.ts';

/** ST38-012 Mr.4(Babe). Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const ST38_012: CardScript = {
  cardId: 'ST38-012',
  textHash: '162a4ca4b9a731',
  verified: {
    source: 'cards/overrides/ST38-012.json (card text in cards/data)',
    date: '2026-12-15',
  },
  abilities: [
    {
      id: 'activate',
      label:
        'You may place 2 cards with a type including "Baroque Works" from your trash at the bottom of your deck in any order: this Character gains +2000 power until the end of your opponent\'s next End Phase',
      kind: 'activate',
      when: 'activateMain',
      oncePerTurn: true,
      cost: [
        {
          move: {
            from: 'trash',
            owner: 'you',
            filter: {
              typeIncludes: 'Baroque Works',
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
            power: {
              target: {
                from: 'self',
                owner: 'you',
              },
              amount: 2000,
              duration: 'untilEndOfOpponentsNextTurn',
            },
          },
        },
      ],
    },
  ],
  rulings: ['reading: "cards" is any category (Characters, Events and Stages with the type)'],
};
