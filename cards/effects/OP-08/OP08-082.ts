import type { CardScript } from '../../src/dsl.ts';

/** OP08-082 Sasaki. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const OP08_082: CardScript = {
  cardId: 'OP08-082',
  textHash: '124d817afa5a2b',
  verified: {
    source: 'cards/overrides/OP08-082.json (Limitless page, cross-checked 2026-11-24)',
    date: '2026-11-24',
  },
  abilities: [
    {
      id: 'activate',
      label:
        "Rest 1 of your DON!! and you may rest this Character: give up to 1 of your opponent's Characters −2 cost during this turn",
      kind: 'activate',
      when: 'activateMain',
      cost: [
        {
          restDon: 1,
        },
        {
          restSelf: true,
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
              amount: -2,
              duration: 'thisTurn',
            },
          },
        },
      ],
    },
  ],
  rulings: [
    'QA-OP08 Q20: the DON!! rest is a cost like ①; resting Sasaki is the optional part, scripted as one cost list paid in full (an active Sasaki and an active DON!! are needed)',
  ],
};
