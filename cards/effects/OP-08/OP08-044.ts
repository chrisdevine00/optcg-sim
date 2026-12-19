import type { CardScript } from '../../src/dsl.ts';

/** OP08-044 Kingdew. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const OP08_044: CardScript = {
  cardId: 'OP08-044',
  textHash: '13091e85624793',
  verified: {
    source: 'cards/overrides/OP08-044.json (card text in cards/data)',
    date: '2026-12-18',
  },
  abilities: [
    {
      id: 'activate',
      label:
        'Once per turn, reveal 2 {Whitebeard Pirates} cards from your hand: this Character gains +2000 power this turn',
      kind: 'activate',
      when: 'activateMain',
      oncePerTurn: true,
      cost: [
        {
          reveal: {
            from: 'hand',
            owner: 'you',
            filter: {
              typeIncludes: 'Whitebeard Pirates',
            },
            pick: {
              exactly: 2,
            },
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
              duration: 'thisTurn',
            },
          },
        },
      ],
    },
  ],
  rulings: ['QA-OP08 Q11: reveal to the opponent'],
};
