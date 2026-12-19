import type { CardScript } from '../../src/dsl.ts';

/** EB01-045 Brook. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const EB01_045: CardScript = {
  cardId: 'EB01-045',
  textHash: '1bd431d30e8c74',
  verified: {
    source: 'cards/overrides/EB01-045.json (card text in cards/data)',
    date: '2026-12-18',
  },
  abilities: [
    {
      id: 'on-play',
      label:
        'If your opponent has a Character with a cost of 0, this Character gains [Rush] during this turn',
      kind: 'auto',
      when: ['onPlay'],
      effect: [
        {
          if: {
            exists: {
              from: 'characters',
              owner: 'opponent',
              filter: {
                cost: {
                  eq: 0,
                },
              },
            },
          },
          then: [
            {
              do: {
                grant: {
                  target: {
                    from: 'self',
                    owner: 'you',
                  },
                  keyword: 'Rush',
                  duration: 'thisTurn',
                },
              },
            },
          ],
        },
      ],
    },
  ],
  rulings: [
    'QA-EB01 Q17: the Rush is kept when the condition ends (it is read once, when the effect resolves)',
  ],
};
