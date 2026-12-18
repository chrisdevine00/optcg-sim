import type { CardScript } from '../../src/dsl.ts';

/** OP08-038 We Would Never Sell a Comrade to an Enemy!!!. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const OP08_038: CardScript = {
  cardId: 'OP08-038',
  textHash: '00894ace9e6b99',
  verified: {
    source: 'cards/overrides/OP08-038.json (card text in cards/data)',
    date: '2026-12-18',
  },
  abilities: [
    {
      id: 'main',
      label:
        "You may rest 2 of your Characters: your Characters cannot be K.O.'d by your opponent's effects until the end of your opponent's next turn",
      kind: 'activate',
      when: 'main',
      cost: [
        {
          rest: {
            from: 'characters',
            owner: 'you',
            pick: {
              exactly: 2,
            },
          },
        },
      ],
      costOptional: true,
      effect: [
        {
          do: {
            restrict: {
              target: {
                from: 'characters',
                owner: 'you',
                pick: {
                  upTo: 1,
                },
              },
              what: {
                cannotBeKOd: {
                  cause: 'opponentEffect',
                },
              },
              duration: 'untilEndOfOpponentsNextTurn',
            },
          },
        },
      ],
    },
    {
      id: 'trigger',
      label: 'Rest up to 1 opponent Character with cost 3 or less',
      kind: 'trigger',
      effect: [
        {
          do: {
            rest: {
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
    'QA-OP08 Q6: a Character played after the Event is not protected (the restriction marks the Characters on the field when it resolves)',
  ],
};
