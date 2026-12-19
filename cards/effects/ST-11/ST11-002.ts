import type { CardScript } from '../../src/dsl.ts';

/** ST11-002 Uta. Scripted from the verified text in cards/data (ST-10-14 group 1). */
export const ST11_002: CardScript = {
  cardId: 'ST11-002',
  textHash: '021cd3087129d0',
  verified: {
    source: 'cards/overrides/ST11-002.json (Limitless cross-check, card text in cards/data)',
    date: '2026-12-18',
  },
  keywords: ['Blocker'],
  abilities: [
    {
      id: 'end-of-turn',
      label:
        'You may trash 1 Event from your hand: set up to 1 of your {FILM} Characters as active',
      kind: 'auto',
      when: ['endOfYourTurn'],
      cost: [
        {
          trash: {
            from: 'hand',
            owner: 'you',
            filter: {
              category: ['Event'],
            },
            pick: {
              exactly: 1,
            },
          },
        },
      ],
      effect: [
        {
          do: {
            setActive: {
              from: 'characters',
              owner: 'you',
              filter: {
                type: 'FILM',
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
