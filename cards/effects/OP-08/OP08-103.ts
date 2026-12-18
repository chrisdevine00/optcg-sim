import type { CardScript } from '../../src/dsl.ts';

/** OP08-103 Charlotte Custard. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const OP08_103: CardScript = {
  cardId: 'OP08-103',
  textHash: '05289634cfa81f',
  verified: {
    source: 'cards/overrides/OP08-103.json (card text in cards/data)',
    date: '2026-12-18',
  },
  abilities: [
    {
      id: 'activate',
      label:
        "You may add 1 card from the top of your Life cards to your hand: up to 1 of your Characters gains +1000 power until the end of your opponent's next turn",
      kind: 'activate',
      when: 'activateMain',
      oncePerTurn: true,
      cost: [
        {
          lifeToHand: {
            from: 'top',
            n: 1,
          },
        },
      ],
      effect: [
        {
          do: {
            power: {
              target: {
                from: 'characters',
                owner: 'you',
                pick: {
                  upTo: 1,
                },
              },
              amount: 1000,
              duration: 'untilEndOfOpponentsNextTurn',
            },
          },
        },
      ],
    },
  ],
};
