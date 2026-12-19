import type { CardScript } from '../../src/dsl.ts';

/** OP07-024 Koala. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const OP07_024: CardScript = {
  cardId: 'OP07-024',
  textHash: '0703845e2f8c6e',
  verified: {
    source: 'cards/overrides/OP07-024.json (card text in cards/data)',
    date: '2026-12-18',
  },
  abilities: [
    {
      id: 'opp-attack',
      label:
        'You may rest this Character: up to 1 of your [Fish-Man] type Characters with a cost of 5 or less gains [Blocker] during this turn',
      kind: 'auto',
      when: ['onOpponentAttack'],
      cost: [
        {
          restSelf: true,
        },
      ],
      effect: [
        {
          do: {
            grant: {
              target: {
                from: 'characters',
                owner: 'you',
                filter: {
                  all: [
                    {
                      type: 'Fish-Man',
                    },
                    {
                      cost: {
                        lte: 5,
                      },
                    },
                  ],
                },
                pick: {
                  upTo: 1,
                },
              },
              keyword: 'Blocker',
              duration: 'thisTurn',
            },
          },
        },
      ],
    },
  ],
  rulings: [
    "QA-OP07 Q9: the Character that gains [Blocker] may block the attack that is under way (the Block Step comes after the [On Your Opponent's Attack] effects); the grant lasts the turn",
  ],
};
