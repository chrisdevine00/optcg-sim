import type { CardScript } from '../../src/dsl.ts';

/** OP04-031 Donquixote Doflamingo. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const OP04_031: CardScript = {
  cardId: 'OP04-031',
  textHash: '0d5db4978cb03f',
  verified: {
    source:
      'cards/overrides/OP04-031.json (official card list cross-check, card text in cards/data)',
    date: '2026-12-18',
  },
  abilities: [
    {
      id: 'on-play',
      label:
        "Up to a total of 3 of your opponent's rested Leader and Character cards will not become active in your opponent's next Refresh Phase",
      kind: 'auto',
      when: ['onPlay'],
      effect: [
        {
          do: {
            skipRefresh: {
              from: ['leader', 'characters'],
              owner: 'opponent',
              filter: {
                state: 'rested',
              },
              pick: {
                upTo: 3,
              },
            },
          },
        },
      ],
    },
  ],
  rulings: [
    'QA-OP04 Q20: a card that becomes active again before the Refresh Phase is not held',
    'QA-OP04 Q21: the controller chooses the cards when the effect resolves',
    'QA-OP04 Q22: 3 Characters (or the Leader and 2 Characters) may be chosen',
  ],
};
