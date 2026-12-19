import type { CardScript } from '../../src/dsl.ts';

/** OP07-080 Kaku. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const OP07_080: CardScript = {
  cardId: 'OP07-080',
  textHash: '0520875213420e',
  verified: {
    source: 'cards/overrides/OP07-080.json (card text in cards/data)',
    date: '2026-12-18',
  },
  abilities: [
    {
      id: 'on-play',
      kind: 'auto',
      when: ['onPlay'],
      label:
        'You may place 2 cards with a type including "CP" from your trash at the bottom of your deck: give up to 1 of your opponent\'s Characters -3 cost during this turn',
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
            cost: {
              target: {
                from: 'characters',
                owner: 'opponent',
                pick: {
                  upTo: 1,
                },
              },
              amount: -3,
              duration: 'thisTurn',
            },
          },
        },
      ],
    },
  ],
};
