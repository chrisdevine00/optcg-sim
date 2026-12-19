import type { CardScript } from '../../src/dsl.ts';

/** OP07-083 Gecko Moria. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const OP07_083: CardScript = {
  cardId: 'OP07-083',
  textHash: '05119d130e8efa',
  verified: {
    source: 'cards/overrides/OP07-083.json (card text in cards/data)',
    date: '2026-12-18',
  },
  abilities: [
    {
      id: 'activate',
      kind: 'activate',
      when: 'activateMain',
      label:
        'You may place 4 {Thriller Bark Pirates} cards from your trash at the bottom of your deck: this Character gains [Banish] and +1000 power during this turn',
      cost: [
        {
          move: {
            from: 'trash',
            owner: 'you',
            filter: {
              type: 'Thriller Bark Pirates',
            },
            pick: {
              exactly: 4,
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
              keyword: 'Banish',
              duration: 'thisTurn',
            },
          },
        },
        {
          do: {
            power: {
              target: {
                from: 'self',
                owner: 'you',
              },
              amount: 1000,
              duration: 'thisTurn',
            },
          },
        },
      ],
    },
  ],
};
