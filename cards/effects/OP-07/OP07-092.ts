import type { CardScript } from '../../src/dsl.ts';

/** OP07-092 Joseph. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const OP07_092: CardScript = {
  cardId: 'OP07-092',
  textHash: '07f661c925e1f3',
  verified: {
    source: 'cards/overrides/OP07-092.json (card text in cards/data)',
    date: '2026-12-18',
  },
  abilities: [
    {
      id: 'on-play',
      kind: 'auto',
      when: ['onPlay'],
      label:
        "Place 2 {CP} cards from your trash at the bottom of your deck: K.O. up to 1 of the opponent's Characters with cost 1 or less",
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
                  lte: 1,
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
};
